"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/**
 * Trailer de YouTube. Carga liviana: muestra la miniatura y recién embebe el
 * iframe cuando el usuario aprieta play (no pesa hasta que hace falta).
 */
export function TrailerEmbed({
  trailerKey,
  title,
}: {
  trailerKey: string | null;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);

  if (!trailerKey) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-white/5 text-sm text-white/50 ring-1 ring-white/10">
        Trailer no disponible
      </div>
    );
  }

  if (playing) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl ring-1 ring-white/10">
        <iframe
          className="size-full"
          src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&rel=0`}
          title={`Trailer de ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative aspect-video w-full overflow-hidden rounded-xl ring-1 ring-white/10"
      style={{
        backgroundImage: `url(https://img.youtube.com/vi/${trailerKey}/hqdefault.jpg)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <span className="absolute inset-0 bg-black/40 transition-colors group-hover:bg-black/25" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
          <Play className="size-7 translate-x-0.5 fill-current" />
        </span>
      </span>
    </button>
  );
}
