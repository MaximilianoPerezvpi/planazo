"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Popcorn, Plus, LogIn, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/movie-matcher/session";
import {
  generateRoomCode,
  normalizeCode,
  randomEmoji,
  REGIONS,
  MEMBER_EMOJIS,
  NICKNAME_KEY,
  EMOJI_KEY,
} from "@/lib/movie-matcher/constants";
import type { Genre } from "@/lib/movie-matcher/types";
import { InstallButton } from "./install-button";

type Tab = "create" | "join";

export function Home() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [tab, setTab] = useState<Tab>("create");

  const [nickname, setNickname] = useState("");
  const [emoji, setEmoji] = useState("🍿");
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreId, setGenreId] = useState<number | "">("");
  const [region, setRegion] = useState("AR");
  const [minRating, setMinRating] = useState(0);

  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNickname(localStorage.getItem(NICKNAME_KEY) ?? "");
    setEmoji(localStorage.getItem(EMOJI_KEY) ?? randomEmoji());
  }, []);

  useEffect(() => {
    fetch("/api/genres")
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((d: { genres: Genre[] }) => setGenres(d.genres))
      .catch(() => {});
  }, []);

  const persist = (name: string) => {
    localStorage.setItem(NICKNAME_KEY, name);
    localStorage.setItem(EMOJI_KEY, emoji);
  };

  const createRoom = async () => {
    const name = nickname.trim();
    if (!name) {
      toast.error("Elegí un apodo primero");
      return;
    }
    setBusy(true);
    try {
      const user = await ensureSession(supabase);
      persist(name);

      let code = "";
      let roomId: string | null = null;
      for (let i = 0; i < 6; i++) {
        code = generateRoomCode();
        const { data, error } = await supabase
          .from("rooms")
          .insert({
            code,
            host_id: user.id,
            region,
            genre_id: genreId === "" ? null : Number(genreId),
            min_rating: minRating,
            media_type: "movie",
          })
          .select("id")
          .single();
        if (!error && data) {
          roomId = data.id;
          break;
        }
        if (error?.code === "23505") continue; // código repetido, reintentá
        throw error ?? new Error("No se pudo crear la sala");
      }

      if (!roomId) throw new Error("No se pudo generar un código de sala");

      await supabase.from("room_members").insert({
        room_id: roomId,
        user_id: user.id,
        nickname: name,
        emoji,
        is_host: true,
      });

      router.push(`/room/${code}`);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "No se pudo crear la sala",
      );
      setBusy(false);
    }
  };

  const joinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = normalizeCode(joinCode);
    if (code.length < 4) {
      toast.error("Ingresá un código válido");
      return;
    }
    if (nickname.trim()) persist(nickname.trim());
    setBusy(true);
    router.push(`/room/${code}`);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <div
          className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15"
          style={{ animation: "mm-float 3s ease-in-out infinite" }}
        >
          <Popcorn className="size-9 text-white" />
        </div>
        <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
          Movie <span className="mm-gradient-text">Matcher</span>
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-balance text-white/60">
          Deslizá películas con tus amigos y descubran juntos qué mirar. Cuando
          todos coinciden… ¡es MATCH! 🍿
        </p>
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="w-full rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        {/* Tabs */}
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-black/30 p-1">
          <TabButton active={tab === "create"} onClick={() => setTab("create")}>
            <Plus className="size-4" /> Crear sala
          </TabButton>
          <TabButton active={tab === "join"} onClick={() => setTab("join")}>
            <LogIn className="size-4" /> Unirse
          </TabButton>
        </div>

        {/* Apodo + emoji (común a ambos) */}
        <div className="mb-5 space-y-3">
          <label className="text-sm font-medium text-white/80">Tu apodo</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEmoji(randomEmoji())}
              className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-lg ring-1 ring-white/15 transition-transform hover:scale-105"
              title="Cambiar emoji"
            >
              {emoji}
            </button>
            <Input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Maxi"
              maxLength={24}
              className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {MEMBER_EMOJIS.slice(0, 8).map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`flex size-7 items-center justify-center rounded-full text-sm transition-all ${
                  emoji === e
                    ? "bg-primary/30 ring-2 ring-primary"
                    : "bg-white/5 hover:bg-white/10"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {tab === "create" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">
                Género (opcional)
              </label>
              <Select
                value={String(genreId)}
                onChange={(v) => setGenreId(v === "" ? "" : Number(v))}
              >
                <option value="">Todos · Populares</option>
                {genres.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">
                  Región
                </label>
                <Select value={region} onChange={setRegion}>
                  {REGIONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">
                  Puntuación mín.
                </label>
                <Select
                  value={String(minRating)}
                  onChange={(v) => setMinRating(Number(v))}
                >
                  <option value="0">Cualquiera</option>
                  <option value="6">6+</option>
                  <option value="7">7+</option>
                  <option value="8">8+</option>
                </Select>
              </div>
            </div>

            <Button
              onClick={createRoom}
              disabled={busy}
              size="lg"
              className="w-full text-base"
            >
              {busy ? (
                <Loader2 className="mr-2 size-5 animate-spin" />
              ) : (
                <Popcorn className="mr-2 size-5" />
              )}
              Crear sala
            </Button>
          </div>
        ) : (
          <form onSubmit={joinRoom} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">
                Código de sala
              </label>
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(normalizeCode(e.target.value))}
                placeholder="K7QMX"
                maxLength={8}
                className="border-white/15 bg-white/5 text-center font-mono text-2xl font-bold uppercase tracking-[0.4em] text-white placeholder:text-white/20"
              />
            </div>
            <Button
              type="submit"
              disabled={busy}
              size="lg"
              className="w-full text-base"
            >
              {busy ? (
                <Loader2 className="mr-2 size-5 animate-spin" />
              ) : (
                <LogIn className="mr-2 size-5" />
              )}
              Unirme
            </Button>
          </form>
        )}
      </motion.div>

      {/* Instalar como app (se oculta si ya está instalada) */}
      <div className="mt-4 w-full">
        <InstallButton />
      </div>

      <p className="mt-6 text-center text-xs text-white/30">
        Datos de películas por{" "}
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white/50"
        >
          TMDB
        </a>
        . Sin registro: entrás con tu apodo.
      </p>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition-colors ${
        active ? "bg-white text-black" : "text-white/60 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-md border border-white/15 bg-white/5 px-3 text-sm text-white outline-none transition-colors focus:ring-2 focus:ring-primary [&>option]:bg-neutral-900"
    >
      {children}
    </select>
  );
}
