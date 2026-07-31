"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/movie-matcher/session";
import type {
  Room,
  RoomMember,
  Match,
  RoomStatus,
} from "@/types/database.types";
import type { SwipeItem } from "@/core/module";

export type RoomPhase = "loading" | "not_found" | "error" | "ready";

export type UseRoom = ReturnType<typeof useRoom>;

type Participants = {
  members: RoomMember[];
  matches: Match[];
  swipedIds: Set<string>;
  likeCounts: Map<string, number>;
};

/**
 * Carga miembros, matches y swipes de una sala. Con RLS por membresía, esto
 * solo devuelve datos si ya sos miembro — por eso se reejecuta tras unirse.
 */
async function fetchParticipants(
  supabase: ReturnType<typeof createClient>,
  roomId: string,
  uid: string,
): Promise<Participants> {
  const [{ data: memberRows }, { data: matchRows }, { data: swipeRows }] =
    await Promise.all([
      supabase.from("room_members").select("*").eq("room_id", roomId),
      supabase
        .from("matches")
        .select("*")
        .eq("room_id", roomId)
        .order("created_at", { ascending: false }),
      supabase.from("swipes").select("*").eq("room_id", roomId),
    ]);

  const swipedIds = new Set<string>();
  const likeCounts = new Map<string, number>();
  for (const s of swipeRows ?? []) {
    if (s.user_id === uid) swipedIds.add(s.item_id);
    if (s.liked) likeCounts.set(s.item_id, (likeCounts.get(s.item_id) ?? 0) + 1);
  }

  return {
    members: memberRows ?? [],
    matches: matchRows ?? [],
    swipedIds,
    likeCounts,
  };
}

/**
 * Estado en vivo de una sala de Movie Matcher: identidad anónima, miembros,
 * mazo de películas, swipes y matches — todo sincronizado por Supabase Realtime.
 */
export function useRoom(code: string) {
  const supabase = useMemo(() => createClient(), []);

  const [phase, setPhase] = useState<RoomPhase>("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [room, setRoom] = useState<Room | null>(null);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set());
  const [matches, setMatches] = useState<Match[]>([]);

  const [deck, setDeck] = useState<SwipeItem[]>([]);
  const [swipedIds, setSwipedIds] = useState<Set<string>>(new Set());
  /** item_id -> nº de likes de la sala (para hints "🔥 a alguien le gustó"). */
  const [likeCounts, setLikeCounts] = useState<Map<string, number>>(new Map());
  const [deckLoading, setDeckLoading] = useState(false);

  const loadingDeckRef = useRef(false);

  const isHost = Boolean(room && userId && room.host_id === userId);
  const me = useMemo(
    () => members.find((m) => m.user_id === userId) ?? null,
    [members, userId],
  );

  // ─── Carga inicial ─────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const user = await ensureSession(supabase);
        if (cancelled) return;
        setUserId(user.id);

        const { data: roomRow, error } = await supabase
          .from("rooms")
          .select("*")
          .eq("code", code)
          .maybeSingle();

        if (cancelled) return;
        if (error) throw error;
        if (!roomRow) {
          setPhase("not_found");
          return;
        }
        setRoom(roomRow);

        const p = await fetchParticipants(supabase, roomRow.id, user.id);
        if (cancelled) return;
        setMembers(p.members);
        setMatches(p.matches);
        setSwipedIds(p.swipedIds);
        setLikeCounts(p.likeCounts);

        setPhase("ready");
      } catch (e) {
        if (cancelled) return;
        setErrorMsg(e instanceof Error ? e.message : "Error desconocido");
        setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [supabase, code]);

  // ─── Realtime: cambios en la BD + presencia ─────────────────────────────────
  useEffect(() => {
    if (!room || !userId) return;

    const channel: RealtimeChannel = supabase.channel(`room:${room.id}`, {
      config: { presence: { key: userId } },
    });

    channel
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_members",
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          setMembers((prev) => {
            if (payload.eventType === "DELETE") {
              return prev.filter((m) => m.id !== (payload.old as RoomMember).id);
            }
            const row = payload.new as RoomMember;
            const idx = prev.findIndex((m) => m.id === row.id);
            if (idx === -1) return [...prev, row];
            const next = [...prev];
            next[idx] = row;
            return next;
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "matches",
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const row = payload.new as Match;
          setMatches((prev) =>
            prev.some((m) => m.id === row.id) ? prev : [row, ...prev],
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "swipes",
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const row = payload.new as {
            item_id: string;
            liked: boolean;
          };
          if (row.liked) {
            setLikeCounts((prev) => {
              const next = new Map(prev);
              next.set(row.item_id, (next.get(row.item_id) ?? 0) + 1);
              return next;
            });
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rooms",
          filter: `id=eq.${room.id}`,
        },
        (payload) => setRoom(payload.new as Room),
      )
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        setOnlineIds(new Set(Object.keys(state)));
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, room?.id, userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Carga del mazo materializado (room_items) ─────────────────────────────
  // El deck ya no lo arma cada cliente: el servidor lo congela en room_items al
  // arrancar la sala. Todos leen el mismo snapshot, ordenado por posición.
  const loadDeck = useCallback(async () => {
    if (!room || loadingDeckRef.current) return;
    loadingDeckRef.current = true;
    setDeckLoading(true);
    try {
      const { data, error } = await supabase
        .from("room_items")
        .select("payload")
        .eq("room_id", room.id)
        .order("position", { ascending: true });
      if (error) throw error;
      setDeck((data ?? []).map((r) => r.payload as unknown as SwipeItem));
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Error cargando el mazo");
    } finally {
      loadingDeckRef.current = false;
      setDeckLoading(false);
    }
  }, [supabase, room]);

  // Cargá el mazo cuando la sala pasa a "swiping".
  useEffect(() => {
    if (room?.status === "swiping" && deck.length === 0) {
      void loadDeck();
    }
  }, [room?.status, deck.length, loadDeck]);

  // Ítems que ME faltan por decidir.
  const pending = useMemo(
    () => deck.filter((m) => !swipedIds.has(m.id)),
    [deck, swipedIds],
  );

  // ─── Acciones ──────────────────────────────────────────────────────────────
  const swipe = useCallback(
    async (itemId: string, liked: boolean) => {
      if (!room || !userId) return;
      // Optimista: sacá la carta ya.
      setSwipedIds((prev) => new Set(prev).add(itemId));
      const { error } = await supabase.from("swipes").upsert(
        {
          room_id: room.id,
          user_id: userId,
          item_id: itemId,
          liked,
        },
        { onConflict: "room_id,user_id,item_id" },
      );
      if (error) {
        // Revertí si falló.
        setSwipedIds((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });
        setErrorMsg("No se pudo registrar el swipe.");
      }
    },
    [supabase, room, userId],
  );

  const join = useCallback(
    async (nickname: string, emoji: string) => {
      if (!room || !userId) return;
      const { data, error } = await supabase
        .from("room_members")
        .upsert(
          {
            room_id: room.id,
            user_id: userId,
            nickname: nickname.slice(0, 24),
            emoji,
            is_host: room.host_id === userId,
          },
          { onConflict: "room_id,user_id" },
        )
        .select()
        .single();
      if (error) {
        setErrorMsg("No se pudo unir a la sala.");
        return;
      }
      if (data) {
        setMembers((prev) =>
          prev.some((m) => m.id === data.id)
            ? prev.map((m) => (m.id === data.id ? data : m))
            : [...prev, data],
        );
      }

      // Con RLS por membresía, recién ahora (ya somos miembros) podemos leer
      // el resto de la sala: recargamos miembros/matches/swipes.
      const p = await fetchParticipants(supabase, room.id, userId);
      setMembers(p.members);
      setMatches(p.matches);
      setSwipedIds(p.swipedIds);
      setLikeCounts(p.likeCounts);
    },
    [supabase, room, userId],
  );

  const startSwiping = useCallback(async () => {
    if (!room || !isHost) return;
    // El servidor construye y congela el mazo (room_items) y pasa a "swiping".
    const res = await fetch(`/api/rooms/${room.code}/deck`, { method: "POST" });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setErrorMsg(body.error ?? "No se pudo preparar el mazo.");
    }
  }, [room, isHost]);

  const backToLobby = useCallback(async () => {
    if (!room || !isHost) return;
    await supabase
      .from("rooms")
      .update({ status: "lobby" as RoomStatus })
      .eq("id", room.id);
  }, [supabase, room, isHost]);

  const leaveRoom = useCallback(async () => {
    if (!room || !userId) return;
    await supabase
      .from("room_members")
      .delete()
      .eq("room_id", room.id)
      .eq("user_id", userId);
  }, [supabase, room, userId]);

  const totalToSwipe = deck.length;
  const swipedCount = deck.filter((m) => swipedIds.has(m.id)).length;

  return {
    phase,
    errorMsg,
    userId,
    room,
    members,
    onlineIds,
    matches,
    isHost,
    me,
    // deck
    pending,
    deckLoading,
    likeCounts,
    swipedCount,
    totalToSwipe,
    // actions
    join,
    swipe,
    startSwiping,
    backToLobby,
    leaveRoom,
  };
}
