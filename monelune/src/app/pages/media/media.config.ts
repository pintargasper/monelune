import { MediaType } from '../../core/models/MediaResponse';

export interface IMediaConfig {
  pageTitle: string;
  featuredLabel: string;
  featuredTypeLabel: string;
  trendingTitle: string;
  trendingDescription: string;
  currentEyebrow: string;
  currentTitle: string;
  currentDescription: string;
  upcomingEyebrow: string;
  upcomingTitle: string;
  upcomingDescription: string;
  topRatedTitle: string;
  topRatedDescription: string;
  genresTitle: string;
  genresEyebrow: string;
  genresDescription: string;
  currentStatus: string;
  upcomingStatus: string;
  exploreLabel: string;
  currentCategory: string;
  upcomingCategory: string;
}

export const MEDIA_CONFIG: Record<MediaType, IMediaConfig> = {
  movie: {
    pageTitle: 'Movies',
    featuredLabel: 'FEATURED MOVIE',
    featuredTypeLabel: 'Movie',
    trendingTitle: 'Trending Movies',
    trendingDescription: 'Movies everyone is talking about',
    currentEyebrow: 'IN CINEMAS',
    currentTitle: 'Now Playing',
    currentDescription: 'Currently showing in cinemas',
    upcomingEyebrow: 'COMING SOON',
    upcomingTitle: 'Upcoming Movies',
    upcomingDescription: 'Discover movies coming to cinemas',
    topRatedTitle: 'Top Rated Movies',
    topRatedDescription: 'Highest-rated movies of all time',
    genresTitle: 'Explore by Genre',
    genresEyebrow: 'FIND YOUR NEXT FAVORITE',
    genresDescription: 'Find something that matches your mood',
    currentStatus: 'NOW IN CINEMAS',
    upcomingStatus: 'COMING SOON',
    exploreLabel: 'Explore Movies',
    currentCategory: 'now-playing',
    upcomingCategory: 'upcoming',
  },

  tv: {
    pageTitle: 'TV Shows',
    featuredLabel: 'FEATURED SERIES',
    featuredTypeLabel: 'TV Show',
    trendingTitle: 'Trending TV Shows',
    trendingDescription: 'TV shows everyone is talking about',
    currentEyebrow: 'CURRENTLY AIRING',
    currentTitle: 'On The Air',
    currentDescription: 'TV shows with episodes airing in the coming days',
    upcomingEyebrow: 'AIRING TODAY',
    upcomingTitle: 'Airing Today',
    upcomingDescription: 'TV shows scheduled to air today',
    topRatedTitle: 'Top Rated TV Shows',
    topRatedDescription: 'Highest-rated TV shows of all time',
    genresTitle: 'Explore by Genre',
    genresEyebrow: 'FIND YOUR NEXT FAVORITE',
    genresDescription: 'Find a TV show that matches your mood',
    currentStatus: 'NOW AIRING',
    upcomingStatus: 'AIRING TODAY',
    exploreLabel: 'Explore TV Shows',
    currentCategory: 'on-the-air',
    upcomingCategory: 'airing-today',
  },
};
