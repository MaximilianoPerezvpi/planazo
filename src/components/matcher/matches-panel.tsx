"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { MovieDetailSheet } from "./movie-detail-sheet";
import { RatingBadge } from "./rating-badge";
import { PosterImage } from "./ui/poster-image";
import { fetchMovieDetail } from "@/lib/movie-matcher/movie-cache";
import { tmdbIdFromItemId } from "@/modules/movies/item";
import type { Match } from "@/types/database.types";
import type { MovieSummary, MovieDetail } from "@/lib/movie-matcher/types";

/**
 * Vista de la pestaña "Matches": la colección de películas en las que todos
 * coincidieron. Cada una abre el detalle (trailer, plataformas, etc.).
 */
export function MatchesView({
  matches,
  region,
}: {
  matches: Match[];
  region: string;
}) {
  const [selected, setSelected] = useState<MovieSummary | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <div className="mx-auto w-full max-w-md px-5">
      <header className="mb-5 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold text-white">Matches</h1>
        <span className="text-sm font-medium tabular-nums text-white/40">
          {matches.length}
        </span>
      </header>

      {matches.length === 0 ? (
        <EmptyMatches />
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {matches.map((m) => (
            <MatchCard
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

      <MovieDetailSheet
        movie={selected}
        region={region}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}

function EmptyMatches() {
  return (
    <div className="mt-10 flex flex-col items-center gap-4 text-center">
      <div className="relative flex size-20 items-center justify-center rounded-3xl bg-white/5 ring-1 ring-white/10">
        <Sparkles className="size-8 text-white/30" />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-white">Todavía nada en común…</p>
        <p className="text-sm text-white/50">
          La noche es joven 🌙 Sigan deslizando y las coincidencias van a
          aparecer acá.
        </p>
      </div>
    </div>
  );
}

function MatchCard({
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
    const tmdbId = tmdbIdFromItemId(match.item_id);
    fetchMovieDetail(tmdbId, region)
      .then((d) => !cancelled && setMovie(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [match.item_id, region]);

  if (!movie) {
    return <li className="aspect-[2/3] rounded-2xl mm-shimmer ring-1 ring-white/10" />;
  }

  return (
    <li>
      <button
        onClick={() => onOpen(movie)}
        className="group relative block aspect-[2/3] w-full overflow-hidden rounded-2xl ring-1 ring-white/10 transition-transform active:scale-95"
      >
        <PosterImage
          src={movie.poster}
          alt={movie.title}
          className="absolute inset-0 size-full"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2.5">
          <p className="truncate text-sm font-semibold text-white">
            {movie.title}
          </p>
          <div className="mt-1">
            <RatingBadge
              rating={movie.rating}
              imdbRating={movie.imdbRating}
              className="scale-90 origin-left"
            />
          </div>
        </div>
      </button>
    </li>
  );
}
