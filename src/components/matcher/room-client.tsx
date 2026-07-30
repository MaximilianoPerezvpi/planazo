"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Popcorn,
  Heart,
  LogOut,
  Loader2,
  AlertTriangle,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useRoom } from "@/hooks/use-room";
import { routes } from "@/lib/constants";
import { MembersBar } from "./members-bar";
import { JoinGate } from "./join-gate";
import { RoomLobby } from "./room-lobby";
import { SwipeDeck } from "./swipe-deck";
import { MatchOverlay } from "./match-overlay";
import { MatchesPanel } from "./matches-panel";
import type { Match } from "@/types/database.types";

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const r = useRoom(code);

  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const handled = useRef<Set<string>>(new Set());
  const initialized = useRef(false);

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

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(r.room?.code ?? "");
      setCopied(true);
      toast.success("Código copiado");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("No se pudo copiar");
    }
  };

  const handleLeave = async () => {
    await r.leaveRoom();
    router.push(routes.home);
  };

  // ── Estados de carga / error ──────────────────────────────────────────────
  if (r.phase === "loading") {
    return (
      <CenteredShell>
        <Loader2 className="size-8 animate-spin text-white/50" />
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
        <Link
          href={routes.home}
          className="rounded-full bg-white px-5 py-2.5 font-semibold text-black transition-transform hover:scale-105"
        >
          Volver al inicio
        </Link>
      </CenteredShell>
    );
  }

  if (r.phase === "error") {
    return (
      <CenteredShell>
        <AlertTriangle className="size-10 text-amber-400" />
        <h1 className="text-2xl font-bold text-white">Algo salió mal</h1>
        <p className="max-w-md text-white/60">{r.errorMsg}</p>
        <p className="max-w-md text-sm text-white/40">
          Verificá que en Supabase esté activado el proveedor{" "}
          <b>Anonymous</b> y que hayas configurado la API de TMDB.
        </p>
        <Link
          href={routes.home}
          className="rounded-full bg-white px-5 py-2.5 font-semibold text-black"
        >
          Volver al inicio
        </Link>
      </CenteredShell>
    );
  }

  // Ready pero todavía no sos miembro → pantalla de ingreso.
  if (!r.me) {
    return <JoinGate code={code} onJoin={r.join} />;
  }

  const room = r.room!;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-12">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 -mx-4 mb-4 flex items-center justify-between gap-2 border-b border-white/10 bg-[#07070d]/80 px-4 py-3 backdrop-blur">
        <Link href={routes.home} className="flex items-center gap-2 text-white">
          <Popcorn className="size-6 text-primary" />
          <span className="hidden font-bold sm:inline">Movie Matcher</span>
        </Link>

        <button
          onClick={copyCode}
          className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-sm font-bold tracking-widest text-white transition-colors hover:bg-white/10"
        >
          {room.code}
          {copied ? (
            <Check className="size-3.5 text-emerald-400" />
          ) : (
            <Copy className="size-3.5 text-white/40" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPanelOpen(true)}
            className="relative flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-sm font-semibold text-rose-300 ring-1 ring-rose-500/30 transition-colors hover:bg-rose-500/25"
          >
            <Heart className="size-4 fill-current" />
            {r.matches.length}
          </button>
          <button
            onClick={handleLeave}
            className="flex size-9 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Salir de la sala"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </header>

      {/* Participantes */}
      <div className="mb-6 flex justify-center">
        <MembersBar
          members={r.members}
          onlineIds={r.onlineIds}
          userId={r.userId}
        />
      </div>

      {/* Contenido según estado */}
      {room.status === "lobby" && (
        <RoomLobby
          room={room}
          members={r.members}
          isHost={r.isHost}
          onStart={r.startSwiping}
        />
      )}

      {room.status === "swiping" && (
        <div className="space-y-4">
          <SwipeDeck
            pending={r.pending}
            region={room.region}
            likeCounts={r.likeCounts}
            onSwipe={r.swipe}
          />
          {r.pending.length === 0 && !r.deckLoading && (
            <div className="mx-auto max-w-sm space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
              <p className="text-white/70">
                Ya viste todas por ahora. Cuando el resto termine, revisá los
                matches 👇
              </p>
              <button
                onClick={() => setPanelOpen(true)}
                className="rounded-full bg-white px-5 py-2 font-semibold text-black"
              >
                Ver matches ({r.matches.length})
              </button>
            </div>
          )}
          <p className="text-center text-xs text-white/30">
            {r.swipedCount} decididas · deslizá o usá ← / →
          </p>
        </div>
      )}

      {/* Overlays */}
      {activeMatch && (
        <MatchOverlay
          movieId={activeMatch.movie_id}
          region={room.region}
          onClose={() => setActiveMatch(null)}
        />
      )}

      <MatchesPanel
        matches={r.matches}
        region={room.region}
        open={panelOpen}
        onOpenChange={setPanelOpen}
      />
    </div>
  );
}

function CenteredShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 text-center">
      {children}
    </div>
  );
}
