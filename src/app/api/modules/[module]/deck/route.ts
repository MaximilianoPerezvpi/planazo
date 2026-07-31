import { NextRequest, NextResponse } from "next/server";
import { getAdapter } from "@/modules/registry";
import type { ModuleConfig } from "@/core/module";

/**
 * Deck genérico de un módulo cualquiera.
 *   GET /api/modules/movies/deck?page=1&config=<json>&locale=es
 *
 * El Core no sabe qué módulo es: resuelve el adapter por el path param y le
 * delega buildDeck(). La `config` va como JSON (temporal; cuando exista
 * rooms.config la leeremos de la sala en vez de la query).
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> },
) {
  const { module } = await params;
  const adapter = getAdapter(module);

  if (!adapter) {
    return NextResponse.json({ error: "module_not_found" }, { status: 404 });
  }
  if (!adapter.isConfigured()) {
    return NextResponse.json({ error: "module_not_configured" }, { status: 503 });
  }

  const sp = req.nextUrl.searchParams;
  const page = Number(sp.get("page") ?? "1") || 1;
  const locale = sp.get("locale") ?? "es";

  let config: ModuleConfig = {};
  const raw = sp.get("config");
  if (raw) {
    try {
      config = JSON.parse(raw) as ModuleConfig;
    } catch {
      return NextResponse.json({ error: "bad_config" }, { status: 400 });
    }
  }

  try {
    const deck = await adapter.buildDeck({ config, context: {}, locale, page });
    return NextResponse.json(deck);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "unknown" },
      { status: 502 },
    );
  }
}
