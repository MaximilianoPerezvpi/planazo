/**
 * Config del módulo Películas (client-safe: se puede importar en el cliente).
 * Reexporta los moods/regiones que ya existían para no duplicar, y define el
 * schema de opciones que la Home mostrará al crear una sala de este módulo.
 */
import type { Json } from "@/types/database.types";

export {
  MOODS,
  REGIONS,
  type MoodId,
} from "@/lib/movie-matcher/constants";

/** Config de una sala de películas (vive en rooms.config jsonb). */
export interface MoviesConfig {
  genreId: number | null;
  region: string;
  minRating: number;
  mediaType: "movie" | "tv";
}

export const MOVIES_DEFAULT_CONFIG: MoviesConfig = {
  genreId: null,
  region: "AR",
  minRating: 0,
  mediaType: "movie",
};

/** Lee de forma segura la config de películas desde el jsonb de la sala. */
export function readMoviesConfig(config: Json | null | undefined): MoviesConfig {
  const c = (config ?? {}) as Partial<MoviesConfig>;
  return {
    genreId: typeof c.genreId === "number" ? c.genreId : null,
    region: typeof c.region === "string" ? c.region : MOVIES_DEFAULT_CONFIG.region,
    minRating: typeof c.minRating === "number" ? c.minRating : 0,
    mediaType: c.mediaType === "tv" ? "tv" : "movie",
  };
}
