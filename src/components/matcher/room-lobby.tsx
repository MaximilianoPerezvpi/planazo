"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Share2,
  Play,
  Loader2,
  Users,
  LogOut,
  MessageCircle,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { REGIONS, readMoviesConfig } from "@/modules/movies/config";
import { QrSheet } from "./qr-sheet";
import type { Room, RoomMember, RoomStatus } from "@/types/database.types";

/** Pestaña "Sala": compartir, participantes en vivo, y controles del anfitrión. */
export function RoomLobby({
  room,
  members,
  isHost,
  status,
  onStart,
  onLeave,
}: {
  room: Room;
  members: RoomMember[];
  isHost: boolean;
  status: RoomStatus;
  onStart: () => Promise<void>;
  onLeave: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/room/${room.code}`
      : "";
  const shareText = `¡Sumate a elegir peli en Movie Matcher! 🍿\nCódigo ${room.code}\n${shareUrl}`;

  const copy = async (text: string, msg = "¡Copiado!") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(msg);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("No se pudo copiar");
    }
  };

  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Movie Matcher", text: shareText, url: shareUrl });
      } catch {
        /* cancelado */
      }
    } else {
      void copy(shareUrl);
    }
  };

  const cfg = readMoviesConfig(room.config);
  const regionLabel =
    REGIONS.find((r) => r.code === cfg.region)?.label ?? cfg.region;
  const host = members.find((m) => m.is_host);

  const handleStart = async () => {
    setStarting(true);
    await onStart();
    setStarting(false);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-7 px-5 text-center">
      {/* Código */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex w-full flex-col items-center gap-2"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
          Código de sala
        </p>
        <button
          onClick={() => copy(room.code, "Código copiado")}
          className="group flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-6 py-4 transition-colors hover:bg-white/10"
        >
          <span className="font-mono text-5xl font-black tracking-[0.28em] text-white">
            {room.code}
          </span>
          {copied ? (
            <Check className="size-6 text-mint" />
          ) : (
            <Copy className="size-6 text-white/40 group-hover:text-white/70" />
          )}
        </button>
      </motion.div>

      {/* Compartir */}
      <div className="grid w-full grid-cols-2 gap-3">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 font-semibold text-black transition-transform active:scale-[.98]"
        >
          <MessageCircle className="size-5 fill-current" />
          Invitar por WhatsApp
        </a>
        <div className="col-span-2 grid grid-cols-3 gap-3">
          <Button
            variant="outline"
            onClick={() => copy(shareUrl, "Link copiado")}
            className="border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <Copy className="size-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setQrOpen(true)}
            className="border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <QrCode className="size-4" />
          </Button>
          <Button
            variant="outline"
            onClick={share}
            className="border-white/15 bg-transparent text-white hover:bg-white/10"
          >
            <Share2 className="size-4" />
          </Button>
        </div>
      </div>

      <QrSheet
        url={shareUrl}
        code={room.code}
        open={qrOpen}
        onOpenChange={setQrOpen}
      />

      {/* Participantes */}
      <div className="w-full space-y-3 rounded-3xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center justify-center gap-2 text-white/60">
          <Users className="size-4" />
          <span className="text-sm font-medium">
            {members.length}{" "}
            {members.length === 1 ? "participante" : "participantes"}
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {members.map((m) => (
            <motion.div
              key={m.id}
              layout
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex flex-col items-center gap-1"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-white/10 text-2xl ring-2 ring-white/10">
                {m.emoji}
              </div>
              <span className="max-w-[5rem] truncate text-xs text-white/70">
                {m.nickname}
                {m.is_host && " 👑"}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      <p className="text-xs text-white/40">
        {cfg.genreId ? "Género elegido" : "Populares"} · {regionLabel}
        {cfg.minRating > 0 && ` · ${cfg.minRating}+`}
      </p>

      {/* Acción principal */}
      {status === "lobby" ? (
        isHost ? (
          <Button
            size="lg"
            onClick={handleStart}
            disabled={starting}
            className="w-full bg-gradient-to-b from-gold-bright to-gold text-base font-semibold text-[#241a05] hover:opacity-95"
          >
            {starting ? (
              <Loader2 className="mr-2 size-5 animate-spin" />
            ) : (
              <Play className="mr-2 size-5 fill-current" />
            )}
            Empezar a swipear
          </Button>
        ) : (
          <div className="flex items-center gap-2 text-white/60">
            <Loader2 className="size-4 animate-spin" />
            Esperando a que {host?.nickname ?? "el anfitrión"} arranque…
          </div>
        )
      ) : status === "deck_building" ? (
        <div className="flex items-center gap-2 text-white/60">
          <Loader2 className="size-4 animate-spin" />
          Preparando el mazo…
        </div>
      ) : (
        <p className="text-sm text-mint">● La partida está en curso</p>
      )}

      <button
        onClick={onLeave}
        className="flex items-center gap-1.5 text-sm text-white/40 transition-colors hover:text-white/70"
      >
        <LogOut className="size-4" /> Salir de la sala
      </button>
    </div>
  );
}
