"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, Play, ExternalLink } from "lucide-react";
import { RatingBadge } from "./rating-badge";
import { GenrePills } from "./genre-pills";
import { ProvidersRow } from "./providers-row";
import { TrailerEmbed } from "./trailer-embed";
import type { MovieDetail } from "@/lib/movie-matcher/types";

/** Explica el match con "inteligencia" a partir de los datos reales de la peli. */
function buildReason(d: MovieDetail): string {
  const parts: string[] = [];
  const g = d.genres[0]?.toLowerCase();
  if (g) parts.push(`se inclinaron por ${g}`);
  const score = d.imdbRating ? parseFloat(d.imdbRating) : d.rating;
  if (score >= 7) parts.push(`con ${score.toFixed(1)} de puntuación`);
  if (d.runtime && d.runtime <= 125) parts.push("y una duración justa");
  if (parts.length === 0) return "Coincidencia total del grupo. 🍿";
  const body = parts.join(", ").replace(/, ([^,]*)$/, " $1");
  return `Todos ${body}. Encaja con lo que buscaba el grupo.`;
}

/** Trocitos de confeti (oro + colores) cayendo detrás del panel. */
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.6 + Math.random() * 1.5,
        color: ["#F5B840", "#FFCB61", "#3DDC97", "#786EFF", "#ffffff"][i % 5],
        size: 6 + Math.random() * 8,
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-[-5%] rounded-sm"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.4,
            background: p.color,
          }}
          initial={{ y: -40, rotate: 0, opacity: 1 }}
          animate={{ y: "110vh", rotate: 360, opacity: [1, 1, 0.5] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

export function MatchOverlay({
  movieId,
  region,
  onClose,
}: {
  movieId: number;
  region: string;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Vibración de celebración (Android).
  useEffect(() => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([25, 40, 25, 40, 90]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/movies/${movieId}?region=${region}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((d: MovieDetail) => !cancelled && setDetail(d))
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [movieId, region]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Fondo: backdrop de la peli + oscurecido + glow oro que respira */}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
        {detail?.backdrop && (
          <motion.img
            src={detail.backdrop}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-20"
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ duration: 6, ease: "easeOut" }}
          />
        )}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 45% at 50% 30%, rgba(245,184,64,.28), transparent 65%)",
          }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity }}
        />
        <Confetti />

        <motion.div
          className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-[#0c0c14]/95 text-white shadow-2xl sm:rounded-[28px]"
          initial={{ y: 60, scale: 0.9, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar pb-safe">
            {/* Encabezado ¡MATCH! */}
            <div className="flex flex-col items-center gap-2 px-6 pb-3 pt-8 text-center">
              <motion.span
                className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Sparkles className="mr-1 inline size-3.5" />
                Coincidieron todos
              </motion.span>
              <motion.h2
                className="text-5xl font-black tracking-tight text-gold-grad"
                initial={{ scale: 0.4, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ delay: 0.16, type: "spring", stiffness: 320, damping: 14 }}
              >
                ¡MATCH!
              </motion.h2>
            </div>

            {loading && !detail ? (
              <div className="flex h-56 items-center justify-center">
                <Loader2 className="size-8 animate-spin text-white/40" />
              </div>
            ) : detail ? (
              <motion.div
                className="space-y-4 px-6 pb-6"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 }}
              >
                <div className="flex gap-4">
                  {detail.poster && (
                    <motion.img
                      src={detail.poster}
                      alt={detail.title}
                      className="h-40 w-28 shrink-0 rounded-2xl object-cover ring-1 ring-white/15"
                      style={{ boxShadow: "0 18px 40px -18px rgba(245,184,64,.5)" }}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.24, type: "spring", stiffness: 260, damping: 18 }}
                    />
                  )}
                  <div className="min-w-0 space-y-2">
                    <h3 className="text-xl font-bold leading-tight">
                      {detail.title}{" "}
                      {detail.year && (
                        <span className="font-normal text-white/50">
                          ({detail.year})
                        </span>
                      )}
                    </h3>
                    <RatingBadge rating={detail.rating} imdbRating={detail.imdbRating} />
                    <GenrePills genres={detail.genres} />
                  </div>
                </div>

                {/* Por qué (IA sobre los datos) */}
                <div className="rounded-2xl border border-gold/20 bg-gold/[0.06] p-3.5">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-gold/80">
                    ✨ Por qué esta
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-white/80">
                    {buildReason(detail)}
                  </p>
                </div>

                <TrailerEmbed trailerKey={detail.trailerKey} title={detail.title} />

                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/50">
                    Dónde verla
                  </h4>
                  <ProvidersRow
                    flatrate={detail.providers.flatrate}
                    rent={detail.providers.rent}
                    buy={detail.providers.buy}
                    region={detail.providerRegion}
                    link={detail.providerLink}
                  />
                </div>
              </motion.div>
            ) : (
              <p className="px-6 pb-6 text-center text-sm text-white/50">
                No pudimos cargar los detalles, pero ¡hay match! 🍿
              </p>
            )}

            {/* Acciones */}
            <div className="sticky bottom-0 flex gap-2.5 border-t border-white/10 bg-[#0c0c14]/95 p-4 backdrop-blur">
              {detail?.providerLink ? (
                <a
                  href={detail.providerLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-b from-gold-bright to-gold py-3 font-bold text-[#241a05] transition-transform active:scale-[.98]"
                >
                  <ExternalLink className="size-4" /> Dónde verla
                </a>
              ) : detail?.trailerUrl ? (
                <a
                  href={detail.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-b from-gold-bright to-gold py-3 font-bold text-[#241a05] transition-transform active:scale-[.98]"
                >
                  <Play className="size-4 fill-current" /> Ver trailer
                </a>
              ) : null}
              <button
                onClick={onClose}
                className="rounded-2xl bg-white/10 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/15"
              >
                Seguir
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
