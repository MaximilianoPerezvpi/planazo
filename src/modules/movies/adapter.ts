import "server-only";
import { getDeck, getMovieDetail, isTmdbConfigured } from "@/lib/tmdb";
import type { MovieSummary } from "@/lib/movie-matcher/types";
import type { ModuleAdapter, SwipeItem, ItemAction } from "@/core/module";

const PREFIX = "tmdb:";

/** TMDB id → id namespaced del Core, y viceversa. */
function toItemId(tmdbId: number): string {
  return `${PREFIX}${tmdbId}`;
}
function toTmdbId(itemId: string): number {
  return Number(itemId.startsWith(PREFIX) ? itemId.slice(PREFIX.length) : itemId);
}

/** MovieSummary (forma TMDB) → SwipeItem (forma genérica del Core). */
function toSwipeItem(m: MovieSummary): SwipeItem {
  return {
    id: toItemId(m.id),
    title: m.title,
    image: m.poster,
    subtitle: m.year ?? undefined,
    badges: [{ label: `★ ${m.rating.toFixed(1)}`, kind: "rating" }],
    meta: {
      tmdbId: m.id,
      overview: m.overview,
      backdrop: m.backdrop,
      genres: m.genres,
      voteCount: m.voteCount,
    },
  };
}

/**
 * Adaptador del módulo Películas. Traduce TMDB al contrato genérico del Core.
 * Toda la lógica específica de películas vive acá dentro.
 */
export const moviesAdapter: ModuleAdapter = {
  id: "movies",

  isConfigured() {
    return isTmdbConfigured();
  },

  async buildDeck({ config, page }) {
    const genreId = (config.genreId as number | null) ?? null;
    const region = (config.region as string) ?? "AR";
    const minRating = (config.minRating as number) ?? 0;

    const deck = await getDeck({ page, genreId, region, minRating });
    return {
      page: deck.page,
      totalPages: deck.totalPages,
      items: deck.movies.map(toSwipeItem),
    };
  },

  async getDetail(itemId, { config }) {
    const region = (config.region as string) ?? "AR";
    const d = await getMovieDetail(toTmdbId(itemId), region);

    const actions: ItemAction[] = [];
    if (d.providerLink)
      actions.push({ label: "Dónde verla", href: d.providerLink, icon: "Tv" });
    if (d.trailerUrl)
      actions.push({ label: "Ver tráiler", href: d.trailerUrl, icon: "Play" });
    if (d.imdbUrl)
      actions.push({ label: "IMDb", href: d.imdbUrl, icon: "Star" });

    return {
      id: itemId,
      title: d.title,
      image: d.poster,
      subtitle: d.year ?? undefined,
      description: d.overview,
      badges: [{ label: `★ ${d.imdbRating ?? d.rating}`, kind: "rating" }],
      actions,
      meta: { tmdbId: d.id, backdrop: d.backdrop, runtime: d.runtime },
      extra: {
        tagline: d.tagline,
        providers: d.providers,
        providerRegion: d.providerRegion,
      },
    };
  },
};
