/** Config del módulo Series (client-safe). */
export { REGIONS } from "@/lib/movie-matcher/constants";

export interface TvConfig {
  region: string;
  minRating: number;
}

export const TV_DEFAULT_CONFIG: TvConfig = {
  region: "AR",
  minRating: 0,
};
