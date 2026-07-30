/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { MovieDetailSheet } from "./movie-detail-sheet";
import { RatingBadge } from "./rating-badge";
import type { Match } from "@/types/database.types";
import type { MovieSummary, MovieDetail } from "@/lib/movie-matcher/types";

export function MatchesPanel({
  matches,
  region,
  open,
  onOpenChange,
}: {
  matches: Match[];
  region: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [selected, setSelected] = useState<MovieSummary | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[80vh] overflow-y-auto border-white/10 bg-[#0c0c14] text-white no-scrollbar sm:max-w-md">
          <DialogTitle className="flex items-center gap-2 text-white">
            <Heart className="size-5 fill-rose-500 text-rose-500" />
            Matches ({matches.length})
          </DialogTitle>
          {matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-white/50">
              Todavía no hay coincidencias. ¡Sigan deslizando!
            </p>
          ) : (
            <ul className="space-y-2">
              {matches.map((m) => (
                <MatchRow
                  key={m.id}
                  match={m}
                  region={region}
                  onOpen={(movie) => {
                    setSelected(movie);
                    setDetailOpen(true);
                  }}
                />
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      <MovieDetailSheet
        movie={selected}
        region={region}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </>
  );
}

function MatchRow({
  match,
  region,
  onOpen,
}: {
  match: Match;
  region: string;
  onOpen: (movie: MovieSummary) => void;
}) {
  const [movie, setMovie] = useState<MovieDetail | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/movies/${match.movie_id}?region=${region}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((d: MovieDetail) => !cancelled && setMovie(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [match.movie_id, region]);

  if (!movie) {
    return (
      <li className="flex h-20 items-center justify-center rounded-xl bg-white/5">
        <Loader2 className="size-4 animate-spin text-white/30" />
      </li>
    );
  }

  return (
    <li>
      <button
        onClick={() => onOpen(movie)}
        className="flex w-full items-center gap-3 rounded-xl bg-white/5 p-2 text-left transition-colors hover:bg-white/10"
      >
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={movie.title}
            className="h-16 w-11 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div className="h-16 w-11 shrink-0 rounded-lg bg-white/10" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">{movie.title}</p>
          <p className="text-xs text-white/50">{movie.year}</p>
          <div className="mt-1">
            <RatingBadge
              rating={movie.rating}
              imdbRating={movie.imdbRating}
              className="scale-90"
            />
          </div>
        </div>
      </button>
    </li>
  );
}
