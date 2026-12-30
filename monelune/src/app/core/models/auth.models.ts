export interface ILoginRequest {
  identifier: string;
  password: string;
}

export interface IRegisterRequest {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface IUserResponse {
  id: string;
  name: string;
  username: string;
  email: string;
  roles: string[];
  enabled: boolean;
  createdAt: string;
}

export interface IAuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: IUserResponse;
}

export interface ICsrfTokenResponse {
  token: string;
  parameterName: string;
  headerName: string;
}

export type ApiErrorCode =
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_INVALID_REFRESH_TOKEN'
  | 'AUTH_USERNAME_ALREADY_EXISTS'
  | 'AUTH_EMAIL_ALREADY_EXISTS'
  | 'AUTH_VALIDATION_FAILED'
  | 'AUTH_UNAUTHORIZED'
  | 'AUTH_FORBIDDEN'
  | 'AUTH_NOT_FOUND'
  | 'AUTH_CONFLICT'
  | 'AUTH_RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'HTTP_ERROR';

export interface IApiErrorResponse {
  status: number;
  code: ApiErrorCode;
  message: string;
  fieldErrors: Record<string, string>;
}

export const AUTH_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  AUTH_INVALID_CREDENTIALS: 'Invalid email/username or password',
  AUTH_INVALID_REFRESH_TOKEN: 'Your session has expired. Please sign in again',
  AUTH_USERNAME_ALREADY_EXISTS: 'This username is already taken',
  AUTH_EMAIL_ALREADY_EXISTS: 'An account with this email already exists',
  AUTH_VALIDATION_FAILED: 'Please check the entered information',
  AUTH_UNAUTHORIZED: 'You must be signed in to access this resource',
  AUTH_FORBIDDEN: 'You do not have permission to perform this action',
  AUTH_NOT_FOUND: 'The requested resource could not be found',
  AUTH_CONFLICT: 'This action conflicts with the current state',
  AUTH_RATE_LIMITED: 'Too many login attempts. Please try again later',
  INTERNAL_ERROR: 'Something went wrong. Please try again later',
  HTTP_ERROR: 'An unexpected error occurred. Please try again',
};
