"use client";

import { useState } from "react";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Imagen (póster/backdrop) con carga elegante: muestra un skeleton con brillo
 * mientras baja y hace fade-in al terminar. Si no hay src, muestra fallback.
 */
export function PosterImage({
  src,
  alt,
  className,
  imgClassName,
  sizes,
}: {
  src: string | null | undefined;
  alt: string;
  /** Clases del contenedor (posición/tamaño, ej. "absolute inset-0" o "size-full"). */
  className?: string;
  imgClassName?: string;
  sizes?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-white/[0.04] text-white/25",
          className,
        )}
      >
        <Film className="size-10" />
      </div>
    );
  }

  return (
    <div className={cn("relative", !loaded && "mm-shimmer", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        draggable={false}
        onLoad={() => setLoaded(true)}
        className={cn(
          "size-full object-cover transition-opacity duration-500 ease-out",
          loaded ? "opacity-100" : "opacity-0",
          imgClassName,
        )}
      />
    </div>
  );
}
