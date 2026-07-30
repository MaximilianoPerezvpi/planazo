import { cn } from "@/lib/utils";

export function GenrePills({
  genres,
  className,
  max = 3,
}: {
  genres: string[];
  className?: string;
  max?: number;
}) {
  if (!genres.length) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {genres.slice(0, max).map((g) => (
        <span
          key={g}
          className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white/90 ring-1 ring-white/15 backdrop-blur-sm"
        >
          {g}
        </span>
      ))}
    </div>
  );
}
