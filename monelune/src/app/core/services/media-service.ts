import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, distinctUntilChanged, finalize, map, of, shareReplay, switchMap, take, tap, } from 'rxjs';
import { API_CONFIG } from '../config/IApiConfig';
import { IMediaState, MediaType } from '../models/media.models';
import { AuthService } from './auth.service';
import { IUserResponse } from '../models/auth.models';

interface IMediaLibraryRequest {
  mediaType: MediaType;
  tmdbId: number;
  inLibrary: boolean;
  watched: boolean;
  rating: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class MediaService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly authService: AuthService = inject(AuthService);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly coreUrl: string = API_CONFIG.coreUrl;
  private readonly libraryEndpoint: string = API_CONFIG.media.library;
  private readonly stateCache: Map<string, IMediaState> = new Map<string, IMediaState>();
  private readonly pendingRequests: Map<string, Observable<IMediaState>> = new Map<string, Observable<IMediaState>>();
  private readonly MAX_CACHE_SIZE = 500;

  private activeUserId: string | null = null;

  constructor() {
    this.authService.currentUser$.pipe(map((user: IUserResponse | null): string | null => user?.id ?? null),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((userId: string | null): void => {
      this.activeUserId = userId;
      this.stateCache.clear();
    });
  }

  getState(mediaType: MediaType, tmdbId: number): Observable<IMediaState> {
    return this.authService.currentUser$.pipe(take(1), switchMap((user: IUserResponse | null): Observable<IMediaState> => {
        const url = `${this.coreUrl}${this.libraryEndpoint}/${mediaType}/${tmdbId}`;
        if (!user?.id) return this.http.get<IMediaState>(url);

        const cacheKey: string = this.createCacheKey(user.id, mediaType, tmdbId);
        const cachedState: IMediaState | undefined = this.stateCache.get(cacheKey);

        if (cachedState) return of({ ...cachedState });
        const pendingRequest: Observable<IMediaState> | undefined = this.pendingRequests.get(cacheKey);

        if (pendingRequest) return pendingRequest;
        const request: Observable<IMediaState> = this.http.get<IMediaState>(url).pipe(tap((state: IMediaState): void => {
          if (this.activeUserId === user.id) this.setCache(cacheKey, state);
        }), finalize((): void => {
            this.pendingRequests.delete(cacheKey);
        }), shareReplay({
          bufferSize: 1,
          refCount: false,
        }));
        this.pendingRequests.set(cacheKey, request);
        return request;
      }),
    );
  }

  updateState(mediaType: MediaType, tmdbId: number, state: IMediaState): Observable<IMediaState> {
    const request: IMediaLibraryRequest = {
      mediaType,
      tmdbId,
      inLibrary: state.inLibrary,
      watched: state.watched,
      rating: state.rating,
    };

    return this.authService.currentUser$.pipe(take(1), switchMap((user: IUserResponse | null): Observable<IMediaState> =>
        this.http.put<void>(`${this.coreUrl}${this.libraryEndpoint}`, request).pipe(
          map((): IMediaState => ({ ...state })),
          tap((updatedState: IMediaState): void => {
            if (user?.id && this.activeUserId === user.id) {
              const cacheKey: string = this.createCacheKey(user.id, mediaType, tmdbId);
              this.stateCache.set(cacheKey, { ...updatedState });
            }
          })
        )
      )
    );
  }

  private createCacheKey(userId: string, mediaType: MediaType, tmdbId: number): string {
    return `${userId}:${mediaType}:${tmdbId}`;
  }

  private setCache(key: string, state: IMediaState): void {
    if (!this.stateCache.has(key) && this.stateCache.size >= this.MAX_CACHE_SIZE) {
      const oldestKey: string | undefined = this.stateCache.keys().next().value;
      if (oldestKey) this.stateCache.delete(oldestKey);
    }
    this.stateCache.set(key, { ...state });
  }
}
