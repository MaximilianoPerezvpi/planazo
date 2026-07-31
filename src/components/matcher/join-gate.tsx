"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Popcorn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MEMBER_EMOJIS,
  randomEmoji,
  NICKNAME_KEY,
  EMOJI_KEY,
} from "@/lib/movie-matcher/constants";

export function JoinGate({
  code,
  onJoin,
}: {
  code: string;
  onJoin: (nickname: string, emoji: string) => Promise<void>;
}) {
  const [nickname, setNickname] = useState("");
  const [emoji, setEmoji] = useState<string>("🍿");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setNickname(localStorage.getItem(NICKNAME_KEY) ?? "");
    setEmoji(localStorage.getItem(EMOJI_KEY) ?? randomEmoji());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = nickname.trim();
    if (!name || submitting) return;
    setSubmitting(true);
    localStorage.setItem(NICKNAME_KEY, name);
    localStorage.setItem(EMOJI_KEY, emoji);
    await onJoin(name, emoji);
    setSubmitting(false);
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-6 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur"
      >
        <div className="space-y-2 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gold/15 text-gold">
            <Popcorn className="size-7" />
          </div>
          <h1 className="text-2xl font-bold text-white">Entrar a la sala</h1>
          <p className="text-sm text-white/60">
            Código{" "}
            <span className="font-mono font-bold tracking-widest text-white">
              {code}
            </span>
          </p>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium text-white/80">Tu apodo</label>
          <Input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Maxi"
            maxLength={24}
            autoFocus
            className="border-white/15 bg-white/5 text-white placeholder:text-white/30"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-white/80">Tu emoji</label>
          <div className="flex flex-wrap gap-2">
            {MEMBER_EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`flex size-9 items-center justify-center rounded-full text-lg transition-all ${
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

        <Button
          type="submit"
          disabled={!nickname.trim() || submitting}
          className="w-full bg-gradient-to-b from-gold-bright to-gold font-semibold text-[#241a05] hover:opacity-95"
          size="lg"
        >
          {submitting ? "Entrando…" : "Entrar 🍿"}
        </Button>
      </motion.form>
    </div>
  );
}
