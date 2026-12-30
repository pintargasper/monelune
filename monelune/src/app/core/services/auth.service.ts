import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, finalize, map, of, shareReplay, switchMap, tap, } from 'rxjs';
import { API_CONFIG, IAuthEndpoints } from '../config/IApiConfig';
import { IAuthResponse, ICsrfTokenResponse, ILoginRequest, IRegisterRequest, IUserResponse, } from '../models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly authUrl: string = API_CONFIG.authUrl;
  private readonly authEndpoints: IAuthEndpoints = API_CONFIG.auth;
  private readonly tokenExpirationBuffer: number = 30_000;
  private readonly currentUserSubject: BehaviorSubject<IUserResponse |null> = new BehaviorSubject<IUserResponse | null>(null);
  readonly currentUser$: Observable<IUserResponse | null> = this.currentUserSubject.asObservable();

  private accessToken: string | null = null;
  private accessTokenExpiresAt: number | null = null;
  private refreshRequest$: Observable<IAuthResponse> | null = null;
  private sessionInitialization$: Observable<boolean> | null = null;

  get currentUser(): IUserResponse | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.accessToken !== null && this.currentUser !== null;
  }

  get isAccessTokenValid(): boolean {
    if (!this.accessToken || !this.accessTokenExpiresAt) return false;
    return Date.now() + this.tokenExpirationBuffer < this.accessTokenExpiresAt;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  initializeSession(): Observable<boolean> {
    if (this.isAccessTokenValid) return of(true);
    if (this.sessionInitialization$) return this.sessionInitialization$;

    this.sessionInitialization$ = this.refresh().pipe(map((): boolean => true),
      catchError((): Observable<boolean> => {
        this.clearAuthentication();
        return of(false);
      }),
      finalize((): void => {
        this.sessionInitialization$ = null;
      }),
      shareReplay({
        bufferSize: 1,
        refCount: false,
      }),
    );
    return this.sessionInitialization$;
  }

  ensureValidSession(): Observable<boolean> {
    if (this.isAccessTokenValid) return of(true);
    return this.refresh().pipe(map((): boolean => true),
      catchError((): Observable<boolean> => {
        this.clearAuthentication();
        return of(false);
      }),
    );
  }

  login(request: ILoginRequest): Observable<IAuthResponse> {
    return this.getCsrfToken().pipe(switchMap((csrf: ICsrfTokenResponse): Observable<IAuthResponse> =>
        this.http.post<IAuthResponse>(`${this.authUrl}${this.authEndpoints.login}`, request, {
          headers: this.createCsrfHeaders(csrf),
          withCredentials: true,
        }),
      ),
      tap((response: IAuthResponse): void => this.setAuthentication(response)),
    );
  }

  refresh(): Observable<IAuthResponse> {
    if (this.refreshRequest$) return this.refreshRequest$;
    this.refreshRequest$ = this.getCsrfToken().pipe(switchMap((csrf: ICsrfTokenResponse): Observable<IAuthResponse> =>
        this.http.post<IAuthResponse>(`${this.authUrl}${this.authEndpoints.refresh}`, {}, {
          headers: this.createCsrfHeaders(csrf),
          withCredentials: true,
        })
      ),
      tap((response: IAuthResponse): void => this.setAuthentication(response)),
      finalize((): void => {
        this.refreshRequest$ = null;
      }),
      shareReplay({
        bufferSize: 1,
        refCount: false,
      }),
    );
    return this.refreshRequest$;
  }

  register(request: IRegisterRequest): Observable<IUserResponse> {
    return this.getCsrfToken().pipe(
      switchMap((csrf: ICsrfTokenResponse): Observable<IUserResponse> =>
        this.http.post<IUserResponse>(`${this.authUrl}${this.authEndpoints.register}`, request, {
          headers: this.createCsrfHeaders(csrf),
          withCredentials: true,
        }),
      ),
    );
  }

  logout(): Observable<void> {
    return this.getCsrfToken().pipe(switchMap((csrf: ICsrfTokenResponse): Observable<void> =>
        this.http.post<void>(`${this.authUrl}${this.authEndpoints.logout}`, {}, {
          headers: this.createCsrfHeaders(csrf),
          withCredentials: true,
        })
      ),
      finalize((): void => this.clearAuthentication()),
    );
  }

  clearAuthentication(): void {
    this.accessToken = null;
    this.accessTokenExpiresAt = null;
    this.currentUserSubject.next(null);
  }

  private getCsrfToken(): Observable<ICsrfTokenResponse> {
    return this.http.get<ICsrfTokenResponse>(`${this.authUrl}${this.authEndpoints.csrf}`, {
      withCredentials: true,
    });
  }

  private createCsrfHeaders(csrfToken: ICsrfTokenResponse): HttpHeaders {
    return new HttpHeaders().set(csrfToken.headerName, csrfToken.token);
  }

  private setAuthentication(response: IAuthResponse): void {
    this.accessToken = response.accessToken;
    this.accessTokenExpiresAt = Date.now() + response.expiresIn * 1000;
    this.currentUserSubject.next(response.user);
  }
}
