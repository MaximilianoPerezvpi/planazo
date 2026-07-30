/** Tipos de películas compartidos entre el servidor (TMDB) y el cliente. */

export type Genre = { id: number; name: string };

export type MovieSummary = {
  id: number;
  title: string;
  year: string | null;
  overview: string;
  poster: string | null;
  backdrop: string | null;
  rating: number; // vote_average de TMDB (0-10)
  voteCount: number;
  genreIds: number[];
  genres: string[];
};

export type WatchProvider = {
  id: number;
  name: string;
  logo: string | null;
};

export type MovieDetail = MovieSummary & {
  tagline: string | null;
  runtime: number | null;
  trailerKey: string | null;
  trailerUrl: string | null;
  imdbId: string | null;
  imdbUrl: string | null;
  imdbRating: string | null; // real (OMDb) o null -> se usa `rating`
  providerRegion: string;
  providerLink: string | null;
  providers: {
    flatrate: WatchProvider[];
    rent: WatchProvider[];
    buy: WatchProvider[];
  };
};

export type Deck = {
  page: number;
  totalPages: number;
  movies: MovieSummary[];
};
