/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RatingBadge } from "./rating-badge";
import { GenrePills } from "./genre-pills";
import { ProvidersRow } from "./providers-row";
import { TrailerEmbed } from "./trailer-embed";
import type { MovieDetail } from "@/lib/movie-matcher/types";

/** Trocitos de confeti que caen detrás del panel. */
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 1.6 + Math.random() * 1.4,
        color: ["#f472b6", "#a78bfa", "#fbbf24", "#34d399", "#60a5fa"][i % 5],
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
          animate={{ y: "110vh", rotate: 360, opacity: [1, 1, 0.6] }}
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
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
        <Confetti />

        <motion.div
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d16] text-white shadow-2xl"
          initial={{ scale: 0.7, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <div className="relative max-h-[85vh] overflow-y-auto no-scrollbar">
            {/* Encabezado ¡MATCH! */}
            <div className="relative flex flex-col items-center gap-1 px-6 pb-4 pt-8 text-center">
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 300 }}
                className="flex items-center gap-2"
              >
                <Sparkles className="size-7 text-amber-300" />
                <h2 className="text-4xl font-black tracking-tight mm-gradient-text">
                  ¡MATCH!
                </h2>
                <Sparkles className="size-7 text-amber-300" />
              </motion.div>
              <p className="text-sm text-white/60">
                Todos quieren ver esta película 🎉
              </p>
            </div>

            {loading && !detail ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="size-8 animate-spin text-white/40" />
              </div>
            ) : detail ? (
              <div className="space-y-4 px-6 pb-6">
                <div className="flex gap-4">
                  {detail.poster && (
                    <img
                      src={detail.poster}
                      alt={detail.title}
                      className="h-40 w-28 shrink-0 rounded-xl object-cover ring-1 ring-white/15"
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
                    <RatingBadge
                      rating={detail.rating}
                      imdbRating={detail.imdbRating}
                    />
                    <GenrePills genres={detail.genres} />
                  </div>
                </div>

                <TrailerEmbed
                  trailerKey={detail.trailerKey}
                  title={detail.title}
                />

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
              </div>
            ) : (
              <p className="px-6 pb-6 text-center text-sm text-white/50">
                No pudimos cargar los detalles, pero ¡hay match!
              </p>
            )}

            <div className="sticky bottom-0 flex gap-3 border-t border-white/10 bg-[#0d0d16]/95 p-4 backdrop-blur">
              <Button
                onClick={onClose}
                className="flex-1 bg-white text-black hover:bg-white/90"
              >
                Seguir eligiendo
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
