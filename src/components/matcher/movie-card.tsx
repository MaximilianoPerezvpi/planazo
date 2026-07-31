/* eslint-disable @next/next/no-img-element */
"use client";

import { Info, Flame, Film } from "lucide-react";
import { RatingBadge } from "./rating-badge";
import { GenrePills } from "./genre-pills";
import type { MovieSummary } from "@/lib/movie-matcher/types";

/**
 * Cara visible de una carta del mazo: póster a pantalla completa con la info
 * clave encima. El botón (i) abre el detalle (trailer, plataformas, etc.).
 */
export function MovieCard({
  movie,
  onInfo,
  likeHint = 0,
}: {
  movie: MovieSummary;
  onInfo?: () => void;
  /** Cuántos OTROS participantes ya le dieron like (para el hint 🔥). */
  likeHint?: number;
}) {
  return (
    <div className="relative size-full overflow-hidden rounded-3xl bg-neutral-900 mm-card-shadow select-none">
      {movie.poster ? (
        <img
          src={movie.poster}
          alt={movie.title}
          draggable={false}
          className="pointer-events-none size-full object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-neutral-800 text-white/30">
          <Film className="size-16" />
        </div>
      )}

      {/* Degradado inferior para legibilidad */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black via-black/70 to-transparent" />

      {/* Hint: a alguien más le gustó */}
      {likeHint > 0 && (
        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-mint/90 px-3 py-1 text-sm font-semibold text-[#052e1c] shadow-lg backdrop-blur">
          <Flame className="size-4 fill-current" />
          {likeHint === 1 ? "A alguien le gustó" : `A ${likeHint} les gustó`}
        </div>
      )}

      {/* Botón info */}
      {onInfo && (
        <button
          type="button"
          onClick={onInfo}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-black/70"
          aria-label="Ver detalles"
        >
          <Info className="size-5" />
        </button>
      )}

      {/* Info principal */}
      <div className="absolute inset-x-0 bottom-0 space-y-2.5 p-5">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-2xl font-bold leading-tight text-white drop-shadow">
            {movie.title}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RatingBadge rating={movie.rating} />
          {movie.year && (
            <span className="text-sm font-medium text-white/70">
              {movie.year}
            </span>
          )}
        </div>
        <GenrePills genres={movie.genres} />
        <p className="line-clamp-2 pt-0.5 text-sm text-white/70">
          {movie.overview || "Sin sinopsis disponible."}
        </p>
      </div>
    </div>
  );
}
