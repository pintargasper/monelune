import config from '../../../../public/config/config.json';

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

export interface IApiConfig {
  authUrl: string;
  coreUrl: string;
  auth: IAuthEndpoints;
  media: IMediaEndpoints;
  imageBaseUrl: string;
}

const runtime: typeof globalThis & { moneluneApiConfig?: IApiConfig } = globalThis;
export const API_CONFIG: IApiConfig = (runtime.moneluneApiConfig ??= {} as IApiConfig);

export async function loadApiConfig(): Promise<void> {
  const response: Response = await fetch(new URL('config/config.json', document.baseURI), {
    cache: 'no-cache',
  });
  if (!response.ok) throw new Error(`Could not load config.json (${response.status})`);
  setApiConfig((await response.json()) as IApiConfig);
}

export function setApiConfig(config: IApiConfig): void {
  const values: unknown[] = [
    config?.authUrl,
    config?.coreUrl,
    config?.imageBaseUrl,
    config?.auth?.login,
    config?.auth?.register,
    config?.auth?.refresh,
    config?.auth?.logout,
    config?.auth?.csrf,
    config?.media?.home,
    config?.media?.movie,
    config?.media?.tv,
    config?.media?.discover,
    config?.media?.library?.core,
    config?.media?.library?.stats,
  ];

  if (values.some((value: unknown) => typeof value !== 'string' || !value.trim())) {
    throw new Error('Invalid config.json: all API settings must be non-empty strings.');
  }
  Object.assign(API_CONFIG, config);
}

setApiConfig(config);
