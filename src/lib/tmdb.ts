import "server-only";
import type {
  Genre,
  MovieSummary,
  MovieDetail,
  WatchProvider,
} from "@/lib/movie-matcher/types";

export type {
  Genre,
  MovieSummary,
  MovieDetail,
  WatchProvider,
} from "@/lib/movie-matcher/types";

/**
 * Cliente de TMDB (The Movie Database) del lado del servidor.
 *
 * La API key NUNCA se expone al navegador: todo pasa por Route Handlers
 * (ver src/app/api/*). Soporta las dos formas de auth de TMDB:
 *   - TMDB_ACCESS_TOKEN  -> token v4 (Bearer)  [recomendado]
 *   - TMDB_API_KEY       -> api_key v3 (query param)
 *
 * Opcional: OMDB_API_KEY para traer la puntuación REAL de IMDb.
 * Sin él, se usa el promedio de votos de TMDB como puntuación.
 */

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p";

const LANGUAGE = process.env.TMDB_LANGUAGE ?? "es-ES";
const ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;
const API_KEY = process.env.TMDB_API_KEY;
const OMDB_API_KEY = process.env.OMDB_API_KEY;

export function isTmdbConfigured() {
  return Boolean(ACCESS_TOKEN || API_KEY);
}

export function img(path: string | null | undefined, size = "w500") {
  return path ? `${IMG_BASE}/${size}${path}` : null;
}

type TmdbFetchOptions = {
  params?: Record<string, string | number | undefined>;
  /** Segundos de caché (ISR). Los detalles cambian poco. */
  revalidate?: number;
};

async function tmdb<T>(path: string, opts: TmdbFetchOptions = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("language", LANGUAGE);

  if (opts.params) {
    for (const [k, v] of Object.entries(opts.params)) {
      if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const headers: Record<string, string> = { accept: "application/json" };
  if (ACCESS_TOKEN) {
    headers.Authorization = `Bearer ${ACCESS_TOKEN}`;
  } else if (API_KEY) {
    url.searchParams.set("api_key", API_KEY);
  } else {
    throw new Error(
      "TMDB no está configurado. Definí TMDB_ACCESS_TOKEN o TMDB_API_KEY.",
    );
  }

  const res = await fetch(url, {
    headers,
    next: { revalidate: opts.revalidate ?? 60 * 60 },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`TMDB ${res.status} en ${path}: ${body.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

// ─── Géneros (cacheados en el módulo) ────────────────────────────────────────

let genreCache: Map<number, string> | null = null;

export async function getGenres(): Promise<Genre[]> {
  const data = await tmdb<{ genres: Genre[] }>("/genre/movie/list", {
    revalidate: 60 * 60 * 24,
  });
  genreCache = new Map(data.genres.map((g) => [g.id, g.name]));
  return data.genres;
}

// ─── Deck (discover) ─────────────────────────────────────────────────────────

type TmdbListItem = {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  release_date?: string;
  first_air_date?: string;
};

export type DeckParams = {
  page?: number;
  genreId?: number | null;
  region?: string;
  minRating?: number;
};

/** Devuelve una página de pelis para el "mazo", ordenadas por popularidad. */
export async function getDeck(params: DeckParams = {}): Promise<{
  page: number;
  totalPages: number;
  movies: MovieSummary[];
}> {
  const data = await tmdb<{
    page: number;
    total_pages: number;
    results: TmdbListItem[];
  }>("/discover/movie", {
    revalidate: 60 * 30,
    params: {
      sort_by: "popularity.desc",
      include_adult: "false",
      include_video: "false",
      page: params.page ?? 1,
      with_genres: params.genreId ?? undefined,
      watch_region: params.region ?? "AR",
      "vote_count.gte": 120,
      "vote_average.gte": params.minRating ?? 0,
    },
  });

  if (!genreCache) await getGenres();

  const movies: MovieSummary[] = data.results.map((m) => ({
    id: m.id,
    title: m.title ?? m.name ?? "Sin título",
    year: (m.release_date ?? m.first_air_date ?? "").slice(0, 4) || null,
    overview: m.overview,
    poster: img(m.poster_path, "w500"),
    backdrop: img(m.backdrop_path, "w780"),
    rating: Math.round(m.vote_average * 10) / 10,
    voteCount: m.vote_count,
    genreIds: m.genre_ids ?? [],
    genres: (m.genre_ids ?? [])
      .map((id) => genreCache?.get(id) ?? "")
      .filter(Boolean),
  }));

  return { page: data.page, totalPages: data.total_pages, movies };
}

/** Igual que getDeck pero para SERIES (discover/tv). Reusa MovieSummary. */
export async function getTvDeck(params: DeckParams = {}): Promise<{
  page: number;
  totalPages: number;
  movies: MovieSummary[];
}> {
  const data = await tmdb<{
    page: number;
    total_pages: number;
    results: TmdbListItem[];
  }>("/discover/tv", {
    revalidate: 60 * 30,
    params: {
      sort_by: "popularity.desc",
      page: params.page ?? 1,
      with_genres: params.genreId ?? undefined,
      watch_region: params.region ?? "AR",
      "vote_count.gte": 80,
      "vote_average.gte": params.minRating ?? 0,
    },
  });

  const movies: MovieSummary[] = data.results.map((m) => ({
    id: m.id,
    title: m.name ?? m.title ?? "Sin título",
    year: (m.first_air_date ?? m.release_date ?? "").slice(0, 4) || null,
    overview: m.overview,
    poster: img(m.poster_path, "w500"),
    backdrop: img(m.backdrop_path, "w780"),
    rating: Math.round(m.vote_average * 10) / 10,
    voteCount: m.vote_count,
    genreIds: m.genre_ids ?? [],
    genres: [],
  }));

  return { page: data.page, totalPages: data.total_pages, movies };
}

// ─── Detalle (trailer + plataformas + IMDb) ──────────────────────────────────

type TmdbVideo = {
  key: string;
  site: string;
  type: string;
  official: boolean;
  size: number;
};

type TmdbProvider = {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
};

type TmdbDetail = {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  tagline: string | null;
  runtime: number | null;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  genres: Genre[];
  release_date?: string;
  imdb_id: string | null;
  videos?: { results: TmdbVideo[] };
  "watch/providers"?: {
    results: Record<
      string,
      {
        link?: string;
        flatrate?: TmdbProvider[];
        rent?: TmdbProvider[];
        buy?: TmdbProvider[];
      }
    >;
  };
};

function pickTrailer(videos: TmdbVideo[] = []): string | null {
  const yt = videos.filter((v) => v.site === "YouTube");
  const byPriority =
    yt.find((v) => v.type === "Trailer" && v.official) ??
    yt.find((v) => v.type === "Trailer") ??
    yt.find((v) => v.type === "Teaser") ??
    yt[0];
  return byPriority?.key ?? null;
}

function mapProviders(list: TmdbProvider[] = []): WatchProvider[] {
  return list.map((p) => ({
    id: p.provider_id,
    name: p.provider_name,
    logo: img(p.logo_path, "w92"),
  }));
}

async function fetchImdbRating(imdbId: string | null): Promise<string | null> {
  if (!imdbId || !OMDB_API_KEY) return null;
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?i=${imdbId}&apikey=${OMDB_API_KEY}`,
      { next: { revalidate: 60 * 60 * 24 } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { imdbRating?: string };
    return data.imdbRating && data.imdbRating !== "N/A"
      ? data.imdbRating
      : null;
  } catch {
    return null;
  }
}

export async function getMovieDetail(
  id: number,
  region = "AR",
): Promise<MovieDetail> {
  const data = await tmdb<TmdbDetail>(`/movie/${id}`, {
    revalidate: 60 * 60 * 6,
    params: {
      append_to_response: "videos,watch/providers",
      include_video_language: "es,en,null",
    },
  });

  // Los trailers en el idioma pedido pueden venir vacíos: probamos EN de respaldo.
  let trailerKey = pickTrailer(data.videos?.results);
  if (!trailerKey) {
    const en = await tmdb<{ results: TmdbVideo[] }>(`/movie/${id}/videos`, {
      revalidate: 60 * 60 * 6,
      params: { language: "en-US" },
    }).catch(() => ({ results: [] as TmdbVideo[] }));
    trailerKey = pickTrailer(en.results);
  }

  const wp = data["watch/providers"]?.results?.[region];
  const imdbRating = await fetchImdbRating(data.imdb_id);

  return {
    id: data.id,
    title: data.title ?? data.name ?? "Sin título",
    year: (data.release_date ?? "").slice(0, 4) || null,
    overview: data.overview,
    poster: img(data.poster_path, "w500"),
    backdrop: img(data.backdrop_path, "w1280"),
    rating: Math.round(data.vote_average * 10) / 10,
    voteCount: data.vote_count,
    genreIds: data.genres.map((g) => g.id),
    genres: data.genres.map((g) => g.name),
    tagline: data.tagline || null,
    runtime: data.runtime,
    trailerKey,
    trailerUrl: trailerKey
      ? `https://www.youtube.com/watch?v=${trailerKey}`
      : null,
    imdbId: data.imdb_id,
    imdbUrl: data.imdb_id ? `https://www.imdb.com/title/${data.imdb_id}` : null,
    imdbRating,
    providerRegion: region,
    providerLink: wp?.link ?? null,
    providers: {
      flatrate: mapProviders(wp?.flatrate),
      rent: mapProviders(wp?.rent),
      buy: mapProviders(wp?.buy),
    },
  };
}
