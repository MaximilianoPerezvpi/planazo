import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdapter } from "@/modules/registry";
import type { ModuleConfig, RoomContext, SwipeItem } from "@/core/module";
import type { Json } from "@/types/database.types";

/**
 * Materializa el mazo de una sala: construye el deck vía el adapter del módulo
 * y lo escribe en `room_items` (snapshot congelado). Solo el anfitrión puede
 * dispararlo. Idempotente: si ya hay items, solo pasa a "swiping".
 *
 *   POST /api/rooms/ABCDE/deck
 */
const PAGES_TO_MATERIALIZE = 3;

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (!room) {
    return NextResponse.json({ error: "room_not_found" }, { status: 404 });
  }
  if (room.host_id !== user.id) {
    return NextResponse.json({ error: "not_host" }, { status: 403 });
  }

  const adapter = getAdapter(room.module);
  if (!adapter) {
    return NextResponse.json({ error: "module_not_found" }, { status: 404 });
  }
  if (!adapter.isConfigured()) {
    return NextResponse.json({ error: "module_not_configured" }, { status: 503 });
  }

  // ¿Ya está materializado? (idempotencia: p. ej. si volvieron al lobby)
  const { count } = await supabase
    .from("room_items")
    .select("id", { count: "exact", head: true })
    .eq("room_id", room.id);

  if (!count) {
    await supabase
      .from("rooms")
      .update({ status: "deck_building" })
      .eq("id", room.id);

    try {
      const collected: SwipeItem[] = [];
      for (let page = 1; page <= PAGES_TO_MATERIALIZE; page++) {
        const deck = await adapter.buildDeck({
          config: room.config as ModuleConfig,
          context: room.context as RoomContext,
          locale: room.locale,
          page,
        });
        collected.push(...deck.items);
        if (page >= deck.totalPages) break;
      }

      const seen = new Set<string>();
      const rows = collected
        .filter((it) => (seen.has(it.id) ? false : (seen.add(it.id), true)))
        .map((it, position) => ({
          room_id: room.id,
          item_id: it.id,
          position,
          payload: it as unknown as Json,
        }));

      if (rows.length) {
        const { error } = await supabase.from("room_items").insert(rows);
        if (error) throw error;
      }
    } catch (e) {
      // Si falló, dejá la sala de nuevo en lobby para poder reintentar.
      await supabase.from("rooms").update({ status: "lobby" }).eq("id", room.id);
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "deck_build_failed" },
        { status: 502 },
      );
    }
  }

  await supabase.from("rooms").update({ status: "swiping" }).eq("id", room.id);
  return NextResponse.json({ ok: true });
}
