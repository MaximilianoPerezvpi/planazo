"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { Heart, X, Info } from "lucide-react";
import { MovieCard } from "./movie-card";
import { MovieDetailSheet } from "./movie-detail-sheet";
import { prefetchMovieDetail } from "@/lib/movie-matcher/movie-cache";
import { tmdbIdFromItemId } from "@/modules/movies/item";
import type { SwipeItem } from "@/core/module";
import type { MovieSummary } from "@/lib/movie-matcher/types";

type CardHandle = { dismiss: (liked: boolean) => void };

const SWIPE_THRESHOLD = 110;

/** El payload del módulo Películas viaja en item.meta (es un MovieSummary). */
function asMovie(item: SwipeItem): MovieSummary {
  return item.meta as unknown as MovieSummary;
}

const SwipeCard = forwardRef<
  CardHandle,
  {
    item: SwipeItem;
    interactive: boolean;
    index: number;
    likeHint: number;
    onInfo: () => void;
    onDecide: (liked: boolean) => void;
  }
>(function SwipeCard(
  { item, interactive, index, likeHint, onInfo, onDecide },
  ref,
) {
  const movie = asMovie(item);
  const x = useMotionValue(0);
  const opacity = useMotionValue(1);
  const rotate = useTransform(x, [-240, 240], [-16, 16]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0]);
  const leaving = useRef(false);

  const decide = useCallback(
    async (liked: boolean) => {
      if (leaving.current) return;
      leaving.current = true;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(18);
      }
      const dir = liked ? 1 : -1;
      animate(opacity, 0, { duration: 0.3, ease: "easeOut" });
      await animate(x, dir * 700, { duration: 0.3, ease: "easeOut" });
      onDecide(liked);
    },
    [x, opacity, onDecide],
  );

  useImperativeHandle(ref, () => ({ dismiss: decide }), [decide]);

  const handleDragEnd = (_e: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_THRESHOLD || info.velocity.x > 600) {
      void decide(true);
    } else if (info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -600) {
      void decide(false);
    } else {
      // Volver al centro.
      animate(x, 0, { type: "spring", stiffness: 320, damping: 22 });
    }
  };

  // Cartas de atrás: apiladas con leve escala/desplazamiento.
  const restingScale = 1 - index * 0.05;
  const restingY = index * 14;

  // Capa externa: maneja el APILADO (escala/desplazamiento). Siempre anima con
  // un objeto, así una carta que sube de nivel se reacomoda con suavidad.
  // Capa interna: maneja el ARRASTRE (x/rotación/opacidad) sin conflictos.
  return (
    <motion.div
      className="absolute inset-0 transition-[filter] duration-300"
      style={{
        zIndex: 20 - index,
        filter: index ? `blur(${index * 1.4}px) brightness(0.8)` : undefined,
      }}
      initial={{ scale: restingScale, y: restingY }}
      animate={{ scale: restingScale, y: restingY }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
    >
      <motion.div
        className="relative size-full"
        style={{ x, rotate, opacity }}
        drag={interactive ? "x" : false}
        dragElastic={0.6}
        onDragEnd={interactive ? handleDragEnd : undefined}
        whileTap={interactive ? { cursor: "grabbing" } : undefined}
      >
        <MovieCard
          movie={movie}
          onInfo={interactive ? onInfo : undefined}
          likeHint={likeHint}
        />

        {/* Sellos LIKE / NOPE */}
        {interactive && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="mm-stamp pointer-events-none absolute left-6 top-8 -rotate-12 border-emerald-400 text-emerald-400"
            >
              Me copa
            </motion.div>
            <motion.div
              style={{ opacity: nopeOpacity }}
              className="mm-stamp pointer-events-none absolute right-6 top-8 rotate-12 border-rose-500 text-rose-500"
            >
              Paso
            </motion.div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
});

export function SwipeDeck({
  pending,
  region,
  likeCounts,
  onSwipe,
}: {
  pending: SwipeItem[];
  region: string;
  likeCounts: Map<string, number>;
  onSwipe: (itemId: string, liked: boolean) => void;
}) {
  const topRef = useRef<CardHandle>(null);
  const [detailMovie, setDetailMovie] = useState<MovieSummary | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const top = pending[0];

  const openInfo = useCallback((item: SwipeItem) => {
    setDetailMovie(asMovie(item));
    setDetailOpen(true);
  }, []);

  // Precargá el detalle de las próximas cartas (match/detalle instantáneos).
  useEffect(() => {
    pending
      .slice(0, 3)
      .forEach((m) => prefetchMovieDetail(tmdbIdFromItemId(m.id), region));
  }, [pending, region]);

  // Atajos de teclado en desktop.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (detailOpen || !top) return;
      if (e.key === "ArrowLeft") topRef.current?.dismiss(false);
      if (e.key === "ArrowRight") topRef.current?.dismiss(true);
      if (e.key.toLowerCase() === "i") openInfo(top);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpen, top, openInfo]);

  const stack = pending.slice(0, 3);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      {/* Área de cartas */}
      <div className="relative aspect-[2/3] w-full max-w-[22rem] touch-none">
        {stack.length === 0 ? (
          <div className="size-full rounded-3xl mm-shimmer ring-1 ring-white/10 mm-card-shadow" />
        ) : (
          stack
            .map((item, i) => ({ item, i }))
            .reverse()
            .map(({ item, i }) => (
              <SwipeCard
                key={item.id}
                ref={i === 0 ? topRef : undefined}
                item={item}
                interactive={i === 0}
                index={i}
                likeHint={likeCounts.get(item.id) ?? 0}
                onInfo={() => openInfo(item)}
                onDecide={(liked) => onSwipe(item.id, liked)}
              />
            ))
        )}
      </div>

      {/* Controles */}
      <div className="flex items-center gap-5">
        <ControlButton
          label="Paso"
          onClick={() => topRef.current?.dismiss(false)}
          disabled={!top}
          className="border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
        >
          <X className="size-7" />
        </ControlButton>

        <ControlButton
          label="Detalles"
          onClick={() => top && openInfo(top)}
          disabled={!top}
          small
          className="border-white/20 bg-white/5 text-white hover:bg-white/10"
        >
          <Info className="size-5" />
        </ControlButton>

        <ControlButton
          label="Me copa"
          onClick={() => topRef.current?.dismiss(true)}
          disabled={!top}
          className="border-emerald-400/40 bg-emerald-400/10 text-emerald-400 hover:bg-emerald-400/20"
        >
          <Heart className="size-7 fill-current" />
        </ControlButton>
      </div>

      <MovieDetailSheet
        movie={detailMovie}
        region={region}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}

function ControlButton({
  children,
  label,
  onClick,
  disabled,
  className,
  small,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex items-center justify-center rounded-full border shadow-lg backdrop-blur transition-all active:scale-90 disabled:opacity-40 ${
        small ? "size-12" : "size-16"
      } ${className}`}
    >
      {children}
    </button>
  );
}
