"use client";

import { useEffect, useState } from "react";
import { Clock, ExternalLink, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { RatingBadge } from "./rating-badge";
import { GenrePills } from "./genre-pills";
import { ProvidersRow } from "./providers-row";
import { TrailerEmbed } from "./trailer-embed";
import type { MovieDetail, MovieSummary } from "@/lib/movie-matcher/types";

export function MovieDetailSheet({
  movie,
  region,
  open,
  onOpenChange,
}: {
  movie: MovieSummary | null;
  region: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [detail, setDetail] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open || !movie) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    setDetail(null);

    fetch(`/api/movies/${movie.id}?region=${region}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((d: MovieDetail) => !cancelled && setDetail(d))
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [open, movie, region]);

  const data = detail ?? movie;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-white/10 bg-[#0c0c14] p-0 text-white no-scrollbar sm:max-w-xl">
        {data && (
          <div>
            {/* Cabecera con backdrop */}
            <div className="relative h-40 w-full overflow-hidden sm:h-52">
              {data.backdrop && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.backdrop}
                  alt=""
                  className="size-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c14] via-[#0c0c14]/60 to-transparent" />
            </div>

            <div className="-mt-16 space-y-5 p-6">
              <div className="space-y-2">
                <DialogTitle className="text-2xl font-bold text-white">
                  {data.title}{" "}
                  {data.year && (
                    <span className="font-normal text-white/50">
                      ({data.year})
                    </span>
                  )}
                </DialogTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <RatingBadge
                    rating={data.rating}
                    imdbRating={detail?.imdbRating}
                  />
                  {detail?.runtime ? (
                    <span className="inline-flex items-center gap-1 text-sm text-white/60">
                      <Clock className="size-3.5" />
                      {detail.runtime} min
                    </span>
                  ) : null}
                </div>
                <GenrePills genres={data.genres} max={5} className="pt-1" />
              </div>

              {detail?.tagline && (
                <p className="italic text-white/60">“{detail.tagline}”</p>
              )}

              {/* Trailer */}
              <section className="space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-white/50">
                  Trailer
                </h3>
                {loading && !detail ? (
                  <div className="flex aspect-video items-center justify-center rounded-xl bg-white/5">
                    <Loader2 className="size-6 animate-spin text-white/40" />
                  </div>
                ) : (
                  <TrailerEmbed
                    trailerKey={detail?.trailerKey ?? null}
                    title={data.title}
                  />
                )}
              </section>

              {/* Sinopsis */}
              <section className="space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-white/50">
                  Sinopsis
                </h3>
                <DialogDescription className="text-sm leading-relaxed text-white/80">
                  {data.overview || "Sin sinopsis disponible."}
                </DialogDescription>
              </section>

              {/* Plataformas */}
              <section className="space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-white/50">
                  Dónde verla
                </h3>
                {loading && !detail ? (
                  <p className="text-sm text-white/40">Buscando plataformas…</p>
                ) : detail ? (
                  <ProvidersRow
                    flatrate={detail.providers.flatrate}
                    rent={detail.providers.rent}
                    buy={detail.providers.buy}
                    region={detail.providerRegion}
                    link={detail.providerLink}
                  />
                ) : null}
              </section>

              {detail?.imdbUrl && (
                <a
                  href={detail.imdbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300 hover:underline"
                >
                  Ver en IMDb <ExternalLink className="size-3.5" />
                </a>
              )}

              {error && (
                <p className="text-sm text-red-400">
                  No pudimos cargar todos los detalles. Revisá tu conexión o la
                  configuración de TMDB.
                </p>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
