import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, finalize, switchMap, tap } from 'rxjs';
import { API_CONFIG, IAuthEndpoints } from '../config/IApiConfig';
import { AuthResponse, CsrfTokenResponse, LoginRequest, RegisterRequest, UserResponse, } from '../models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly authUrl: string = API_CONFIG.authUrl;
  private readonly authEndpoints: IAuthEndpoints = API_CONFIG.auth;
  private readonly currentUserSubject: BehaviorSubject<UserResponse | null> = new BehaviorSubject<UserResponse | null>(null);
  readonly currentUser$: Observable<UserResponse | null> = this.currentUserSubject.asObservable();

  private accessToken: string | null = null;

  get currentUser(): UserResponse | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.accessToken !== null;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.getCsrfToken().pipe(
      switchMap((csrfToken: CsrfTokenResponse): Observable<AuthResponse> =>
        this.http.post<AuthResponse>(`${this.authUrl}${this.authEndpoints.login}`, request, {
          headers: this.createCsrfHeaders(csrfToken),
          withCredentials: true,
        }),
      ),
      tap((response: AuthResponse): void => this.setAuthentication(response)),
    );
  }

  refresh(): Observable<AuthResponse> {
    return this.getCsrfToken().pipe(
      switchMap((csrfToken: CsrfTokenResponse): Observable<AuthResponse> =>
        this.http.post<AuthResponse>(`${this.authUrl}${this.authEndpoints.refresh}`, {}, {
          headers: this.createCsrfHeaders(csrfToken),
          withCredentials: true,
        })
      ),
      tap((response: AuthResponse): void => this.setAuthentication(response)),
    );
  }

  register(request: RegisterRequest): Observable<UserResponse> {
    return this.getCsrfToken().pipe(
      switchMap((csrfToken: CsrfTokenResponse): Observable<UserResponse> =>
        this.http.post<UserResponse>(`${this.authUrl}${this.authEndpoints.register}`, request, {
          headers: this.createCsrfHeaders(csrfToken),
          withCredentials: true,
        }),
      ),
    );
  }

  logout(): Observable<void> {
    return this.getCsrfToken().pipe(
      switchMap((csrfToken: CsrfTokenResponse): Observable<void> =>
        this.http.post<void>(`${this.authUrl}${this.authEndpoints.logout}`, {}, {
          headers: this.createCsrfHeaders(csrfToken),
          withCredentials: true,
        })
      ),
      finalize((): void => this.clearAuthentication()),
    );
  }

  private getCsrfToken(): Observable<CsrfTokenResponse> {
    return this.http.get<CsrfTokenResponse>(`${this.authUrl}${this.authEndpoints.csrf}`, {
      withCredentials: true,
    });
  }

  private createCsrfHeaders(csrfToken: CsrfTokenResponse): HttpHeaders {
    return new HttpHeaders().set(csrfToken.headerName, csrfToken.token);
  }

  private setAuthentication(response: AuthResponse): void {
    this.accessToken = response.accessToken;
    this.currentUserSubject.next(response.user);
  }

  private clearAuthentication(): void {
    this.accessToken = null;
    this.currentUserSubject.next(null);
  }
}
