import "server-only";
import { getTvDeck, isTmdbConfigured } from "@/lib/tmdb";
import type { MovieSummary } from "@/lib/movie-matcher/types";
import type { ModuleAdapter, SwipeItem } from "@/core/module";
import { itemIdFromTvId, tvIdFromItemId } from "./item";

/** Serie (forma TMDB, reusa MovieSummary) → SwipeItem genérico. */
function toSwipeItem(m: MovieSummary): SwipeItem {
  return {
    id: itemIdFromTvId(m.id),
    title: m.title,
    image: m.poster,
    subtitle: m.year ?? undefined,
    badges: [{ label: `★ ${m.rating.toFixed(1)}`, kind: "rating" }],
    meta: m as unknown as Record<string, unknown>,
  };
}

/**
 * Adaptador del módulo Series. Demuestra que sumar un módulo = implementar este
 * contrato y registrarlo, sin tocar el Core. Usa el mismo TMDB (discover/tv).
 */
export const tvAdapter: ModuleAdapter = {
  id: "tv",

  isConfigured() {
    return isTmdbConfigured();
  },

  async buildDeck({ config, page }) {
    const region = (config.region as string) ?? "AR";
    const minRating = (config.minRating as number) ?? 0;
    const deck = await getTvDeck({ page, region, minRating });
    return {
      page: deck.page,
      totalPages: deck.totalPages,
      items: deck.movies.map(toSwipeItem),
    };
  },

  async getDetail(itemId) {
    // Detalle rico por módulo llega en una fase de UI posterior; por ahora,
    // un ItemDetail mínimo con un enlace a la ficha de TMDB.
    const id = tvIdFromItemId(itemId);
    return {
      id: itemId,
      title: "Serie",
      image: null,
      actions: [
        { label: "Ver ficha", href: `https://www.themoviedb.org/tv/${id}` },
      ],
    };
  },
};
