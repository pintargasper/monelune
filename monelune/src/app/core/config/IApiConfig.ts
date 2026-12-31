export interface IAuthEndpoints {
  login: string;
  register: string;
  refresh: string;
  logout: string;
  csrf: string;
}

export interface IMediaEndpoints {
  home: string;
  movie: string;
  tv: string;
  discover: string;
  library: ILibrary;
}

export interface ILibrary {
  core: string;
  stats: string;
}

interface IApiConfig {
  authUrl: string;
  coreUrl: string;
  auth: IAuthEndpoints;
  media: IMediaEndpoints;
  imageBaseUrl: string;
}

export const API_CONFIG: IApiConfig = {
  authUrl: 'http://localhost:8082/api/v1/auth',
  coreUrl: 'http://localhost:8081/api/v1/core',

  auth: {
    login: '/login',
    register: '/register',
    refresh: '/refresh',
    logout: '/logout',
    csrf: '/csrf'
  },

  media: {
    home: '/media/home',
    movie: '/media/movie',
    tv: '/media/tv',
    discover: '/media/discover',
    library: {
      core: '/library',
      stats: '/library/stats'
    }
  },

  imageBaseUrl: 'https://image.tmdb.org/t/p'
};
