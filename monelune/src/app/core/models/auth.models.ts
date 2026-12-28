export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  roles: string[];
  enabled: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserResponse;
}

export interface CsrfTokenResponse {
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

export interface ApiErrorResponse {
  status: number;
  code: ApiErrorCode;
  message: string;
  fieldErrors: Record<string, string>;
}
