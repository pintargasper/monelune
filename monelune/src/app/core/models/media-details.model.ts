import { IMediaState } from './media.models';

export type MediaDetailsType = 'MOVIE' | 'TV';

export interface IMediaDetails {
  id: number;
  mediaType: MediaDetailsType;
  title: string;
  originalTitle: string;
  tagline: string | null;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  lastAirDate?: string | null;
  voteAverage: number | null;
  voteCount: number | null;
  popularity: number | null;
  runtime: number | null;
  episodeRunTime: number[] | null;
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
  status: string | null;
  genres: IMediaDetailsGenre[];
  credits: IMediaCredits | null;
  videos: IMediaVideo[] | null;
  userState: IMediaState | null;
}

export interface IMediaDetailsGenre {
  id: number;
  name: string;
}

export interface IMediaCredits {
  cast: IMediaCastMember[] | null;
  crew: IMediaCrewMember[] | null;
}

export interface IMediaCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number | null;
}

export interface IMediaCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface IMediaVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean | null;
  published_at: string | null;
}
