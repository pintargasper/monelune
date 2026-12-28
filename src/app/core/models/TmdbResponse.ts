export interface ITmdbResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface ITmdbMovie {
  id: number;
  title: string;
  original_title?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count?: number;
  genre_ids?: number[];
}

export interface ITmdbTvShow {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  overview?: string;
  first_air_date: string;
  vote_average: number;
}

export interface ITmdbGenre {
  id: number;
  name: string;
}

export interface ITmdbGenresResponse {
  genres: ITmdbGenre[];
}
