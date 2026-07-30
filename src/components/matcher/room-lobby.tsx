"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Share2, Play, Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { REGIONS } from "@/lib/movie-matcher/constants";
import type { Room, RoomMember } from "@/types/database.types";

export function RoomLobby({
  room,
  members,
  isHost,
  onStart,
}: {
  room: Room;
  members: RoomMember[];
  isHost: boolean;
  onStart: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/room/${room.code}`
      : "";

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("¡Copiado!");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("No se pudo copiar");
    }
  };

  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Movie Matcher",
          text: `Sumate a elegir peli. Código: ${room.code}`,
          url: shareUrl,
        });
      } catch {
        /* cancelado */
      }
    } else {
      void copy(shareUrl);
    }
  };

  const regionLabel =
    REGIONS.find((r) => r.code === room.region)?.label ?? room.region;

  const host = members.find((m) => m.is_host);

  const handleStart = async () => {
    setStarting(true);
    await onStart();
    setStarting(false);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-8 py-8 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <p className="text-sm font-medium uppercase tracking-widest text-white/40">
          Código de sala
        </p>
        <button
          onClick={() => copy(room.code)}
          className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 transition-colors hover:bg-white/10"
        >
          <span className="font-mono text-5xl font-black tracking-[0.3em] text-white">
            {room.code}
          </span>
          {copied ? (
            <Check className="size-6 text-emerald-400" />
          ) : (
            <Copy className="size-6 text-white/40 group-hover:text-white/70" />
          )}
        </button>
        <p className="text-sm text-white/50">
          Compartilo con tus amigos para que se sumen
        </p>
      </motion.div>

      <div className="flex w-full gap-3">
        <Button
          variant="outline"
          onClick={() => copy(shareUrl)}
          className="flex-1 border-white/15 bg-transparent text-white hover:bg-white/10"
        >
          <Copy className="mr-2 size-4" /> Copiar link
        </Button>
        <Button
          variant="outline"
          onClick={share}
          className="flex-1 border-white/15 bg-transparent text-white hover:bg-white/10"
        >
          <Share2 className="mr-2 size-4" /> Compartir
        </Button>
      </div>

      {/* Participantes */}
      <div className="w-full space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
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
        Filtro:{" "}
        <span className="text-white/70">
          {room.genre_id ? "Género elegido" : "Populares"} · {regionLabel}
          {room.min_rating > 0 && ` · ${room.min_rating}+`}
        </span>
      </p>

      {isHost ? (
        <Button
          size="lg"
          onClick={handleStart}
          disabled={starting}
          className="w-full text-base"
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
      )}
    </div>
  );
}
