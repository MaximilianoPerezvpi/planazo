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
        "inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-2.5 py-1 text-sm font-semibold text-gold-bright ring-1 ring-gold/30",
        className,
      )}
    >
      <Star className="size-3.5 fill-gold text-gold" />
      <span className="tabular-nums">{value}</span>
      <span className="text-[10px] font-bold uppercase tracking-wide text-gold-bright/70">
        {source}
      </span>
    </span>
  );
}
