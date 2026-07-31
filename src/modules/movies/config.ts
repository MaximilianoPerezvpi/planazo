/**
 * Config del módulo Películas (client-safe: se puede importar en el cliente).
 * Reexporta los moods/regiones que ya existían para no duplicar, y define el
 * schema de opciones que la Home mostrará al crear una sala de este módulo.
 */
export {
  MOODS,
  REGIONS,
  type MoodId,
} from "@/lib/movie-matcher/constants";

/** Valores por defecto de la config de una sala de películas. */
export const MOVIES_DEFAULT_CONFIG = {
  genreId: null as number | null,
  region: "AR",
  minRating: 0,
  mediaType: "movie" as "movie" | "tv",
};

export type MoviesConfig = typeof MOVIES_DEFAULT_CONFIG;
