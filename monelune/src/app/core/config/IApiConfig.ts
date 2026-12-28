export interface IAuthEndpoints {
  login: string;
  register: string;
  refresh: string;
  logout: string;
  csrf: string;
}

interface IApiConfig {
  authUrl: string;
  auth: IAuthEndpoints;
}

export const API_CONFIG: IApiConfig = {
  authUrl: 'http://localhost:8082/api/v1/auth',

  auth: {
    login: '/login',
    register: '/register',
    refresh: '/refresh',
    logout: '/logout',
    csrf: '/csrf',
  },
};
