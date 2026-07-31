"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2, AlertTriangle, Clapperboard, ArrowRight } from "lucide-react";
import { useRoom } from "@/hooks/use-room";
import { routes } from "@/lib/constants";
import { MembersBar } from "./members-bar";
import { JoinGate } from "./join-gate";
import { RoomLobby } from "./room-lobby";
import { SwipeDeck } from "./swipe-deck";
import { MatchOverlay } from "./match-overlay";
import { MatchesView } from "./matches-panel";
import { BottomNav, type RoomTab } from "./bottom-nav";
import { tmdbIdFromItemId } from "@/modules/movies/item";
import type { Match } from "@/types/database.types";

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const r = useRoom(code);

  const [tab, setTab] = useState<RoomTab>("sala");
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const handled = useRef<Set<string>>(new Set());
  const initialized = useRef(false);
  const startedRef = useRef(false);

  // Cuando arranca la partida, llevá a todos al Deck automáticamente.
  useEffect(() => {
    if (r.room?.status === "swiping" && !startedRef.current) {
      startedRef.current = true;
      setTab("deck");
    }
  }, [r.room?.status]);

  // Mostrar overlay solo para matches NUEVOS (no los previos a que entraras).
  useEffect(() => {
    if (r.phase !== "ready") return;
    if (!initialized.current) {
      r.matches.forEach((m) => handled.current.add(m.id));
      initialized.current = true;
      return;
    }
    const fresh = r.matches.find((m) => !handled.current.has(m.id));
    if (fresh) {
      handled.current.add(fresh.id);
      setActiveMatch(fresh);
    }
  }, [r.matches, r.phase]);

  const handleLeave = async () => {
    await r.leaveRoom();
    router.push(routes.home);
  };

  // ── Estados de carga / error ──────────────────────────────────────────────
  if (r.phase === "loading") {
    return (
      <CenteredShell>
        <Loader2 className="size-8 animate-spin text-gold" />
        <p className="text-white/60">Entrando a la sala…</p>
      </CenteredShell>
    );
  }

  if (r.phase === "not_found") {
    return (
      <CenteredShell>
        <div className="text-6xl">🍿</div>
        <h1 className="text-2xl font-bold text-white">Sala no encontrada</h1>
        <p className="max-w-sm text-white/60">
          El código <span className="font-mono font-bold">{code}</span> no
          existe o la sala se cerró.
        </p>
        <HomeLink />
      </CenteredShell>
    );
  }

  if (r.phase === "error") {
    return (
      <CenteredShell>
        <AlertTriangle className="size-10 text-gold" />
        <h1 className="text-2xl font-bold text-white">Se nos cortó la película</h1>
        <p className="max-w-md text-white/60">{r.errorMsg}</p>
        <p className="max-w-md text-sm text-white/40">
          Verificá que en Supabase esté activado el proveedor{" "}
          <b>Anonymous</b> y que hayas configurado la API de TMDB.
        </p>
        <HomeLink />
      </CenteredShell>
    );
  }

  // Ready pero todavía no sos miembro → pantalla de ingreso.
  if (!r.me) {
    return <JoinGate code={code} onJoin={r.join} />;
  }

  const room = r.room!;
  const region = (room.config as { region?: string })?.region ?? "AR";

  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      {/* Presencia flotante (sin barra tradicional) */}
      <div className="pointer-events-none sticky top-0 z-30 flex justify-center pt-safe">
        <div className="pointer-events-auto mt-2">
          <MembersBar
            members={r.members}
            onlineIds={r.onlineIds}
            userId={r.userId}
          />
        </div>
      </div>

      {/* Contenido con transición entre pestañas (enter-only: se remonta por
          key, sin animación de salida que pueda quedar colgada con los sheets). */}
      <main className="flex-1 pb-32 pt-4">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
            {tab === "deck" && (
              <DeckTab
                region={region}
                pending={r.pending}
                likeCounts={r.likeCounts}
                swipedCount={r.swipedCount}
                deckLoading={r.deckLoading}
                matchesCount={r.matches.length}
                isSwiping={room.status === "swiping"}
                onSwipe={r.swipe}
                onGoSala={() => setTab("sala")}
                onGoMatches={() => setTab("matches")}
              />
            )}

            {tab === "matches" && (
              <MatchesView matches={r.matches} region={region} />
            )}

            {tab === "sala" && (
              <RoomLobby
                room={room}
                members={r.members}
                isHost={r.isHost}
                status={room.status}
                onStart={r.startSwiping}
                onLeave={handleLeave}
              />
            )}
        </motion.div>
      </main>

      <BottomNav
        value={tab}
        onChange={setTab}
        matchesCount={r.matches.length}
      />

      {activeMatch && (
        <MatchOverlay
          movieId={tmdbIdFromItemId(activeMatch.item_id)}
          region={region}
          onClose={() => setActiveMatch(null)}
        />
      )}
    </div>
  );
}

// ── Pestaña Deck ─────────────────────────────────────────────────────────────
function DeckTab({
  region,
  pending,
  likeCounts,
  swipedCount,
  deckLoading,
  matchesCount,
  isSwiping,
  onSwipe,
  onGoSala,
  onGoMatches,
}: {
  region: string;
  pending: React.ComponentProps<typeof SwipeDeck>["pending"];
  likeCounts: React.ComponentProps<typeof SwipeDeck>["likeCounts"];
  swipedCount: number;
  deckLoading: boolean;
  matchesCount: number;
  isSwiping: boolean;
  onSwipe: React.ComponentProps<typeof SwipeDeck>["onSwipe"];
  onGoSala: () => void;
  onGoMatches: () => void;
}) {
  if (!isSwiping) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-sm flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="flex size-20 items-center justify-center rounded-3xl bg-white/5 ring-1 ring-white/10">
          <Clapperboard className="size-9 text-white/40" />
        </div>
        <div className="space-y-1">
          <p className="text-lg font-semibold text-white">
            La función no empezó
          </p>
          <p className="text-sm text-white/50">
            Cuando el anfitrión arranque, las películas aparecen acá.
          </p>
        </div>
        <button
          onClick={onGoSala}
          className="flex items-center gap-1.5 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
        >
          Ir a la Sala <ArrowRight className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4 px-4">
      <SwipeDeck
        pending={pending}
        region={region}
        likeCounts={likeCounts}
        onSwipe={onSwipe}
      />

      {pending.length === 0 && !deckLoading && (
        <div className="mx-auto max-w-sm space-y-3 rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="text-white/70">
            Ya viste todo el catálogo por ahora. 🍿
          </p>
          <button
            onClick={onGoMatches}
            className="rounded-full bg-gradient-to-b from-gold-bright to-gold px-5 py-2 font-semibold text-[#241a05]"
          >
            Ver matches ({matchesCount})
          </button>
        </div>
      )}

      <p className="text-center text-xs text-white/30">
        {swipedCount} decididas · deslizá o usá ← / →
      </p>
    </div>
  );
}

function CenteredShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-6 text-center">
      {children}
    </div>
  );
}

function HomeLink() {
  return (
    <Link
      href={routes.home}
      className="rounded-full bg-gradient-to-b from-gold-bright to-gold px-5 py-2.5 font-semibold text-[#241a05] transition-transform hover:scale-105"
    >
      Volver al inicio
    </Link>
  );
}
