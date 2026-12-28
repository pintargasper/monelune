export type MediaType = 'movie' | 'tv';
export type AvailabilityStatus = 'IN_CINEMAS' | 'COMING_SOON' | 'AIRING_TODAY' | 'AIRING_SOON' | null;

export interface IMediaItem {
  id: number;
  title: string;
  originalTitle: string;
  originalLanguage: string;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  releaseDate: string;
  voteAverage: number | null;
  voteCount: number | null;
  popularity: number | null;
  adult: boolean | null;
  video: boolean | null;
  availabilityStatus: AvailabilityStatus;
  genreIds: number[];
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

export interface HomePageResponse {
  trendingMovies: IMediaItem[];
  trendingTvShows: IMediaItem[];
}
