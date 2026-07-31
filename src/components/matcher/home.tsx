"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Popcorn, Plus, LogIn, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/movie-matcher/session";
import {
  generateRoomCode,
  normalizeCode,
  randomEmoji,
  REGIONS,
  MOODS,
  type MoodId,
  MEMBER_EMOJIS,
  NICKNAME_KEY,
  EMOJI_KEY,
} from "@/lib/movie-matcher/constants";
import { haptic } from "@/lib/movie-matcher/haptics";
import { InstallButton } from "./install-button";

type Tab = "create" | "join";

export function Home() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [tab, setTab] = useState<Tab>("create");

  const [nickname, setNickname] = useState("");
  const [emoji, setEmoji] = useState("🍿");
  const [mood, setMood] = useState<MoodId>("sorpresa");
  const [region, setRegion] = useState("AR");
  const [minRating, setMinRating] = useState(0);

  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNickname(localStorage.getItem(NICKNAME_KEY) ?? "");
    setEmoji(localStorage.getItem(EMOJI_KEY) ?? randomEmoji());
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
    haptic(15);
    setBusy(true);
    try {
      const user = await ensureSession(supabase);
      persist(name);

      const genreId = MOODS.find((m) => m.id === mood)?.genreId ?? null;
      let code = "";
      let roomId: string | null = null;
      for (let i = 0; i < 6; i++) {
        code = generateRoomCode();
        const { data, error } = await supabase
          .from("rooms")
          .insert({
            code,
            host_id: user.id,
            module: "movies",
            config: {
              genreId,
              region,
              minRating,
              mediaType: "movie",
            },
            context: { mood },
            locale: "es",
          })
          .select("id")
          .single();
        if (!error && data) {
          roomId = data.id;
          break;
        }
        if (error?.code === "23505") continue;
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
      toast.error(e instanceof Error ? e.message : "No se pudo crear la sala");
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
    haptic(15);
    setBusy(true);
    router.push(`/room/${code}`);
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center px-5 py-10">
      {/* Hero */}
      <motion.header
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8 text-center"
      >
        <div
          className="mx-auto mb-5 flex size-16 items-center justify-center rounded-[20px] border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.02]"
          style={{
            boxShadow:
              "0 0 0 1px rgba(245,184,64,.12), 0 16px 40px -16px rgba(245,184,64,.4)",
            animation: "mm-float 3.5s ease-in-out infinite",
          }}
        >
          <Popcorn className="size-9 text-white" />
        </div>
        <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold">
          Elijan juntos · sin peleas
        </p>
        <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl">
          Movie <span className="text-gold-grad">Matcher</span>
        </h1>
        <p className="mx-auto mt-3 max-w-[19rem] text-balance text-[0.95rem] leading-relaxed text-white/55">
          Deslizá pelis con tus amigos. Cuando todos coinciden… ¡es match! 🍿
        </p>
      </motion.header>

      {/* Panel */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl"
      >
        {/* Tabs */}
        <Segmented
          value={tab}
          onChange={(v) => setTab(v as Tab)}
          options={[
            { value: "create", label: "Crear sala", icon: <Plus className="size-4" /> },
            { value: "join", label: "Unirse", icon: <LogIn className="size-4" /> },
          ]}
        />

        {/* Identidad */}
        <div className="mt-5 space-y-3">
          <Label>Tu apodo</Label>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setEmoji(randomEmoji())}
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-xl ring-1 ring-white/12 transition-transform active:scale-90"
              title="Cambiar emoji"
            >
              {emoji}
            </button>
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Maxi"
              maxLength={24}
              className="h-11 w-full rounded-2xl border border-white/12 bg-white/5 px-4 text-white outline-none transition-colors placeholder:text-white/30 focus:border-gold/50 focus:ring-2 focus:ring-gold/25"
            />
          </div>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {MEMBER_EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`flex size-9 shrink-0 items-center justify-center rounded-full text-lg transition-all ${
                  emoji === e
                    ? "bg-gold/20 ring-2 ring-gold"
                    : "bg-white/5 hover:bg-white/10"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {tab === "create" ? (
          <div className="mt-6 space-y-5">
            <div className="space-y-2.5">
              <Label>¿Qué onda hoy?</Label>
              <MoodGrid value={mood} onChange={setMood} />
            </div>

            <div className="space-y-2.5">
              <Label>Región de streaming</Label>
              <ChipRow
                value={region}
                onChange={setRegion}
                options={REGIONS.map((r) => ({ value: r.code, label: r.label }))}
              />
            </div>

            <div className="space-y-2.5">
              <Label>Puntuación mínima</Label>
              <Segmented
                value={String(minRating)}
                onChange={(v) => setMinRating(Number(v))}
                options={[
                  { value: "0", label: "Todas" },
                  { value: "6", label: "6+" },
                  { value: "7", label: "7+" },
                  { value: "8", label: "8+" },
                ]}
              />
            </div>

            <BigButton onClick={createRoom} busy={busy}>
              <Popcorn className="size-5" /> Crear sala
            </BigButton>
          </div>
        ) : (
          <form onSubmit={joinRoom} className="mt-6 space-y-5">
            <div className="space-y-2.5">
              <Label>Código de sala</Label>
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(normalizeCode(e.target.value))}
                placeholder="K7QMX"
                maxLength={8}
                inputMode="text"
                autoCapitalize="characters"
                className="h-16 w-full rounded-2xl border border-white/12 bg-white/5 text-center font-mono text-3xl font-bold uppercase tracking-[0.35em] text-white outline-none transition-colors placeholder:text-white/20 focus:border-gold/50 focus:ring-2 focus:ring-gold/25"
              />
            </div>
            <BigButton type="submit" busy={busy}>
              <ArrowRight className="size-5" /> Unirme
            </BigButton>
          </form>
        )}
      </motion.div>

      {/* Instalar */}
      <div className="mt-4">
        <InstallButton />
      </div>

      <p className="mt-6 text-center text-[0.7rem] text-white/30">
        Datos por{" "}
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/20 underline-offset-2 hover:text-white/50"
        >
          TMDB
        </a>{" "}
        · Sin registro: entrás con tu apodo
      </p>
    </div>
  );
}

/* ── Controles ──────────────────────────────────────────────────────────── */

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[0.8rem] font-medium text-white/70">
      {children}
    </label>
  );
}

function Segmented({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; icon?: React.ReactNode }[];
}) {
  return (
    <div
      className="grid gap-1 rounded-full bg-black/30 p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
    >
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => {
              haptic(8);
              onChange(o.value);
            }}
            className="relative flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-semibold transition-colors"
          >
            {active && (
              <motion.span
                layoutId={`seg-${options.map((x) => x.value).join()}`}
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                className="absolute inset-0 rounded-full bg-gradient-to-b from-gold-bright to-gold"
              />
            )}
            <span
              className={`relative z-10 flex items-center gap-1.5 ${
                active ? "text-[#241a05]" : "text-white/60"
              }`}
            >
              {o.icon}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function MoodGrid({
  value,
  onChange,
}: {
  value: MoodId;
  onChange: (v: MoodId) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {MOODS.map((m) => {
        const active = value === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              haptic(8);
              onChange(m.id);
            }}
            className={`flex flex-col items-center gap-1 rounded-2xl border py-3 transition-all active:scale-95 ${
              active
                ? "border-gold bg-gold/15"
                : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
            }`}
          >
            <span className="text-2xl leading-none">{m.emoji}</span>
            <span
              className={`text-[0.7rem] font-medium ${
                active ? "text-gold" : "text-white/60"
              }`}
            >
              {m.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ChipRow({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-gold bg-gold/15 text-gold"
                : "border-white/12 bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function BigButton({
  children,
  onClick,
  busy,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  busy?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-gold-bright to-gold text-base font-bold text-[#241a05] shadow-[0_12px_30px_-12px_rgba(245,184,64,.6)] transition-all active:scale-[.98] disabled:opacity-60"
    >
      {busy ? <Loader2 className="size-5 animate-spin" /> : children}
    </button>
  );
}
