import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';
import { API_CONFIG } from '../config/IApiConfig';
import { AuthService } from '../services/auth.service';
import { IAuthResponse } from '../models/auth.models';

export const authInterceptor: HttpInterceptorFn = (request: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {

  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);
  const coreUrl: string = API_CONFIG.coreUrl.replace(/\/$/, '');
  const isCoreRequest: boolean = request.url === coreUrl || request.url.startsWith(`${coreUrl}/`);

  if (!isCoreRequest) return next(request);
  const sessionCheck$: Observable<boolean> = authService.getAccessToken() ? authService.ensureValidSession() : of(false);

  return sessionCheck$.pipe(
    switchMap((): Observable<HttpEvent<unknown>> => {
      const accessToken: string | null = authService.getAccessToken();
      const authenticatedRequest: HttpRequest<unknown> = accessToken ? request.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      }) : request;

      return next(authenticatedRequest).pipe(catchError((error: unknown): Observable<HttpEvent<unknown>> => {
        if (!(error instanceof HttpErrorResponse) || error.status !== 401 || !accessToken) return throwError((): unknown => error);
        return authService.refresh().pipe(switchMap((response: IAuthResponse): Observable<HttpEvent<unknown>> => {
          const retryRequest: HttpRequest<unknown> = request.clone({
            setHeaders: {
              Authorization: `${response.tokenType} ${response.accessToken}`,
            },
          });
          return next(retryRequest);
        }),
          catchError((refreshError: any): Observable<never> => {
            authService.clearAuthentication();
            if (router.url !== '/login') {
              void router.navigate(['/login'], {
                queryParams: {
                  returnUrl: router.url,
                },
              });
            }
            return throwError((): any => refreshError);
          }));
        }),
      );
    }),
  );
};
