export type MediaType = 'movie' | 'tv';
export type MediaStatus = 'current' | 'upcoming' | null;

export interface MediaItem {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  releaseDate: string;
  voteAverage: number;
}

export interface MediaGenre {
  id: number;
  name: string;
}

export interface MediaData {
  featured: MediaItem | null;
  trending: MediaItem[];
  current: MediaItem[];
  upcoming: MediaItem[];
  topRated: MediaItem[];
  genres: MediaGenre[];
}
