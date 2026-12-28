export type MediaType = 'movie' | 'tv';
export type MediaStatus = 'current' | 'upcoming' | null;

export interface IMediaItem {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  releaseDate: string;
  voteAverage: number;
}

export interface IMediaGenre {
  id: number;
  name: string;
}

export interface MediaData {
  featured: IMediaItem | null;
  trending: IMediaItem[];
  current: IMediaItem[];
  upcoming: IMediaItem[];
  topRated: IMediaItem[];
  genres: IMediaGenre[];
}
