import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Puntuación de la película. Si hay IMDb real (OMDb) la muestra como "IMDb";
 * si no, cae al promedio de TMDB. Siempre sobre 10.
 */
export function RatingBadge({
  rating,
  imdbRating,
  className,
}: {
  rating: number;
  imdbRating?: string | null;
  className?: string;
}) {
  const value = imdbRating ?? (rating > 0 ? rating.toFixed(1) : "—");
  const source = imdbRating ? "IMDb" : "TMDB";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-sm font-semibold text-amber-300 ring-1 ring-amber-400/30",
        className,
      )}
    >
      <Star className="size-3.5 fill-amber-300 text-amber-300" />
      <span className="tabular-nums">{value}</span>
      <span className="text-[10px] font-bold uppercase tracking-wide text-amber-300/70">
        {source}
      </span>
    </span>
  );
}
