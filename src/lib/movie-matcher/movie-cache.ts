import type { MovieDetail } from "@/lib/movie-matcher/types";

/**
 * Caché en memoria (por sesión) de los detalles de película.
 * Deduplica requests: el deck, el detalle, la grilla de matches y el overlay
 * de match piden el mismo id → una sola llamada a /api/movies/[id].
 */
const cache = new Map<string, Promise<MovieDetail>>();

export function fetchMovieDetail(
  id: number,
  region: string,
): Promise<MovieDetail> {
  const key = `${id}:${region}`;
  let promise = cache.get(key);
  if (!promise) {
    promise = fetch(`/api/movies/${id}?region=${region}`).then((r) =>
      r.ok ? (r.json() as Promise<MovieDetail>) : Promise.reject(r),
    );
    // No cachear errores: si falla, permitir reintento.
    promise.catch(() => cache.delete(key));
    cache.set(key, promise);
  }
  return promise;
}

/** Precarga (fire-and-forget) para tener el detalle listo antes de que se pida. */
export function prefetchMovieDetail(id: number, region: string): void {
  void fetchMovieDetail(id, region).catch(() => {});
}
