export type MediaType = 'movie' | 'tv';
export type AvailabilityStatus = 'IN_CINEMAS' | 'COMING_SOON' | 'AIRING_TODAY' | 'AIRING_SOON' | null;
export type LibraryFilter = 'all' | 'library' | 'watched' | 'ratings';
export type LibraryMediaType = 'all' | 'movie' | 'tv';

export interface IMediaState {
  inLibrary: boolean;
  watched: boolean;
  rating: number | null;
}

export interface IMediaItem {
  id: number;
  mediaType: MediaType;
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
  userState?: IMediaState | null;
}

export interface IMediaGenre {
  id: number;
  name: string;
}

export interface IMediaData {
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

export interface IDiscoverMediaItem extends Omit<IMediaItem, 'availabilityStatus'> {
  mediaType: MediaType;
}

export interface IDiscoverPageResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: IDiscoverMediaItem[];
}

export interface IDiscoverParams {
  type?: 'all' | 'movie' | 'tv';
  query?: string;
  genreId?: number;
  year?: number;
  minRating?: number;
  sortBy?: string;
  page?: number;
}

export interface ILibraryPageParams {
  filter: LibraryFilter;
  mediaType: LibraryMediaType;
  page: number;
}

export interface ILibraryStats {
  total: number;
  inLibrary: number;
  watched: number;
  rated: number;
}
