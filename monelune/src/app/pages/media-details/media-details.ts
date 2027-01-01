import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { EMPTY, Subject, catchError, concatMap, defer, finalize, switchMap, tap } from 'rxjs';
import { IMediaCastMember, IMediaCrewMember, IMediaDetails, IMediaVideo} from '../../core/models/media-details.model';
import { IMediaState, MediaType } from '../../core/models/media.models';
import { AuthService } from '../../core/services/auth.service';
import { MediaService } from '../../core/services/media-service';
import { TmdbService } from '../../core/services/tmdb.service';

interface StateUpdateRequest {
  mediaType: MediaType;
  mediaId: number;
  state: IMediaState;
}

@Component({
  selector: 'app-media-details',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './media-details.html',
  styleUrl: './media-details.scss',
})
export class MediaDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly mediaService = inject(MediaService);
  private readonly authService = inject(AuthService);
  private readonly stateUpdates$ = new Subject<StateUpdateRequest>();
  readonly tmdbService = inject(TmdbService);

  mediaType: MediaType = 'movie';
  mediaId = 0;

  details: IMediaDetails | null = null;

  loading = true;
  loadError = '';
  actionError = '';

  userState: IMediaState = {
    inLibrary: false,
    watched: false,
    rating: null,
  };

  private confirmedUserState: IMediaState = {
    inLibrary: false,
    watched: false,
    rating: null,
  };

  private pendingStateUpdates = 0;

  heroBackground = '';

  trailerOpen = false;
  trailerUrl: SafeResourceUrl | null = null;

  ngOnInit(): void {
    this.setupStateUpdates();
    this.loadMediaDetails();
  }

  private loadMediaDetails(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          const routePath = this.route.snapshot.routeConfig?.path ?? '';
          this.mediaType = routePath.includes('tv') ? 'tv' : 'movie';
          this.mediaId = id;
          this.loading = true;
          this.loadError = '';
          this.actionError = '';
          this.details = null;

          this.userState = {
            inLibrary: false,
            watched: false,
            rating: null,
          };

          this.confirmedUserState = {
            inLibrary: false,
            watched: false,
            rating: null,
          };

          this.heroBackground = '';
          this.closeTrailer();

          if (!Number.isInteger(id) || id <= 0) {
            this.loading = false;
            this.loadError = 'Invalid media ID.';
            return EMPTY;
          }

          return defer(() => this.tmdbService.getMediaDetails(this.mediaType, id)).pipe(
            tap((response: IMediaDetails) => {
              if (!response) throw new Error('Empty media response.');
              this.details = response;
              const initialState: IMediaState = response.userState
                ? { ...response.userState }
                : {
                    inLibrary: false,
                    watched: false,
                    rating: null,
                  };
              this.confirmedUserState = { ...initialState };
              this.userState = { ...initialState };
              this.details.userState = { ...initialState };
              this.setHeroBackground();
            }),
            catchError((error) => {
              console.error('Unable to load media details:', error);
              this.details = null;
              this.heroBackground = '';
              this.loadError = 'Unable to load media details. Please try again.';
              return EMPTY;
            }),
            finalize(() => {
              this.loading = false;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  private setupStateUpdates(): void {
    this.stateUpdates$
      .pipe(
        concatMap((request) =>
          this.mediaService.updateState(request.mediaType, request.mediaId, request.state).pipe(
            tap((savedState: IMediaState) => {
              if (request.mediaType === this.mediaType && request.mediaId === this.mediaId) {
                this.confirmedUserState = { ...savedState };
                if (this.pendingStateUpdates === 1) {
                  this.userState = { ...savedState };
                  if (this.details) {
                    this.details.userState = { ...savedState };
                  }
                }
              }
            }),

            catchError((_) => {
              if (request.mediaType === this.mediaType && request.mediaId === this.mediaId) {
                this.actionError = 'Unable to save your changes. Please try again.';
                if (this.pendingStateUpdates === 1) {
                  this.userState = { ...this.confirmedUserState };
                  if (this.details) {
                    this.details.userState = {
                      ...this.confirmedUserState,
                    };
                  }
                }
              }
              return EMPTY;
            }),
            finalize(() => {
              this.pendingStateUpdates = Math.max(0, this.pendingStateUpdates - 1);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  get isTv(): boolean {
    return this.mediaType === 'tv';
  }

  get releaseYear(): string | null {
    const date = this.details?.releaseDate;
    if (!date) return null;
    const year = date.substring(0, 4);
    return /^\d{4}$/.test(year) ? year : null;
  }

  get runtimeDisplay(): string | null {
    const runtime = this.details?.runtime;
    if (runtime != null && runtime > 0) {
      const hours = Math.floor(runtime / 60);
      const minutes = runtime % 60;
      if (hours > 0 && minutes > 0) return `${hours}h ${minutes}min`;
      if (hours > 0) return `${hours}h`;
      return `${minutes}min`;
    }

    const episodeRuntime = this.details?.episodeRunTime?.find((value) => value > 0);
    return episodeRuntime ? `${episodeRuntime}min / episode` : null;
  }

  get crew(): IMediaCrewMember[] {
    const crew = this.details?.credits?.crew ?? [];
    const directors = crew
      .filter((person) => person.job === 'Director')
      .filter((person, index, list) => list.findIndex((item) => item.id === person.id) === index)
      .slice(0, 2);

    const producerJobs = [
      'Executive Producer',
      'Producer',
      'Co-Producer',
      'Supervising Producer',
      'Line Producer',
    ];

    const producers = crew
      .filter((person) => producerJobs.includes(person.job))
      .filter((person, index, list) => list.findIndex((item) => item.id === person.id) === index)
      .slice(0, 4);

    return [...directors, ...producers];
  }

  get cast(): IMediaCastMember[] {
    return this.details?.credits?.cast?.slice(0, 20) ?? [];
  }

  get genres(): string[] {
    return this.details?.genres?.map((genre) => genre.name) ?? [];
  }

  get trailer(): IMediaVideo | null {
    const videos = this.details?.videos ?? [];
    const youtubeVideos = videos.filter((video) => video.site === 'YouTube' && !!video.key);
    return (
      youtubeVideos.find((video) => video.type === 'Trailer' && video.official) ??
      youtubeVideos.find((video) => video.type === 'Trailer') ??
      youtubeVideos.find((video) => video.type === 'Teaser' && video.official) ??
      youtubeVideos.find((video) => video.type === 'Teaser') ??
      null
    );
  }

  get ratingDisplay(): string {
    return this.userState.rating !== null ? `${this.userState.rating}/10` : '—/10';
  }

  getPersonImage(profilePath: string | null): string {
    return profilePath
      ? this.tmdbService.getImageUrl(profilePath, 'w185')
      : 'assets/images/no-poster.png';
  }

  onPersonImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (image.dataset['fallbackApplied'] === 'true') {
      image.style.visibility = 'hidden';
      return;
    }

    image.dataset['fallbackApplied'] = 'true';
    image.src = 'assets/images/no-poster.png';
  }

  private setHeroBackground(): void {
    const imageUrl = this.details?.backdropPath
      ? this.tmdbService.getImageUrl(this.details.backdropPath, 'w1280')
      : 'assets/images/no-poster-featured.png';
    this.heroBackground = `linear-gradient(90deg,rgba(24, 27, 39, 0.98) 0%, rgba(24, 27, 39, 0.88) 45%, rgba(24, 27, 39, 0.55) 100%), url("${imageUrl}")`;
  }

  toggleLibrary(): void {
    this.updateUserState({
      ...this.userState,
      inLibrary: !this.userState.inLibrary,
    });
  }

  toggleWatched(): void {
    this.updateUserState({
      ...this.userState,
      watched: !this.userState.watched,
    });
  }

  rateMedia(rating: number): void {
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) return;
    this.updateUserState({
      ...this.userState,
      rating,
    });
  }

  clearRating(): void {
    if (this.userState.rating === null) return;
    this.updateUserState({
      ...this.userState,
      rating: null,
    });
  }

  private updateUserState(nextState: IMediaState): void {
    if (!this.authService.getAccessToken()) {
      this.actionError = 'Please sign in to manage your library.';
      return;
    }

    this.userState = { ...nextState };
    this.actionError = '';
    this.pendingStateUpdates += 1;
    this.stateUpdates$.next({
      mediaType: this.mediaType,
      mediaId: this.mediaId,
      state: { ...nextState },
    });
  }

  openTrailer(): void {
    const trailer = this.trailer;
    if (!trailer) return;
    const url = `https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`;
    this.trailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    this.trailerOpen = true;
  }

  closeTrailer(): void {
    this.trailerOpen = false;
    this.trailerUrl = null;
  }
}
