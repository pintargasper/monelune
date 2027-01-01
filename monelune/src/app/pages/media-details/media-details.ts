import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { EMPTY, Subject, catchError, concatMap, defer, finalize, switchMap, tap, timeout, TimeoutError, Observable } from 'rxjs';
import { IMediaCastMember, IMediaCrewMember, IMediaDetails, IMediaVideo } from '../../core/models/media-details.model';
import { IMediaState, MediaType } from '../../core/models/media.models';
import { AuthService } from '../../core/services/auth.service';
import { MediaService } from '../../core/services/media-service';
import { TmdbService } from '../../core/services/tmdb.service';
import { StarRating } from '../../shared/components/star-rating/star-rating';
import { VideoPlayer } from '../../shared/components/video-player/video-player';
import { TrackOverflow } from '../../shared/directives/track-overflow';

interface IStateUpdateRequest {
  mediaType: MediaType;
  mediaId: number;
  state: IMediaState;
}

const EMPTY_USER_STATE: IMediaState = {
  inLibrary: false,
  watched: false,
  rating: null,
};

@Component({
  selector: 'app-media-details',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe, StarRating, VideoPlayer, TrackOverflow],
  templateUrl: './media-details.html',
  styleUrl: './media-details.scss',
})
export class MediaDetails implements OnInit {

  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private readonly mediaService: MediaService = inject(MediaService);
  private readonly authService: AuthService = inject(AuthService);
  private readonly stateUpdates$: Subject<IStateUpdateRequest> = new Subject<IStateUpdateRequest>();
  readonly tmdbService: TmdbService = inject(TmdbService);

  mediaType: MediaType = 'movie';
  mediaId: number = 0;
  details: IMediaDetails | null = null;
  loading: boolean = true;
  loadError: string = '';
  actionError: string = '';
  userState: IMediaState = { ...EMPTY_USER_STATE };
  heroBackground: string = '';
  cast: IMediaCastMember[] = [];
  castOverflows: boolean = false;
  crewOverflows: boolean = false;
  crew: IMediaCrewMember[] = [];
  crewGroups: { department: string; members: IMediaCrewMember[] }[] = [];
  videos: IMediaVideo[] = [];
  trailer: IMediaVideo | null = null;
  playingVideo: IMediaVideo | null = null;
  externalVideoLink: string = '';

  private confirmedUserState: IMediaState = {
    ...EMPTY_USER_STATE,
  };

  private pendingStateUpdates: number = 0;

  ngOnInit(): void {
    this.setupStateUpdates();
    this.loadMediaDetails();
  }

  private loadMediaDetails(): void {
    this.route.paramMap
      .pipe(
        switchMap((params: ParamMap): Observable<IMediaDetails> => {
          const id: number = Number(params.get('id'));
          const routePath: string = this.route.snapshot.routeConfig?.path ?? '';

          this.mediaType = routePath.includes('tv') ? 'tv' : 'movie';
          this.mediaId = id;
          this.resetPage();

          if (!Number.isInteger(id) || id <= 0) {
            this.loading = false;
            this.loadError = 'Invalid media ID.';
            this.cdr.markForCheck();
            return EMPTY;
          }

          return defer((): Observable<IMediaDetails> =>
            this.tmdbService.getMediaDetails(this.mediaType, id),
          ).pipe(
            timeout({ first: 15000 }),
            tap((response: IMediaDetails): void => {
              if (!response) throw new Error('Invalid media response.');
              this.details = response;
              this.cast = [...(response.credits?.cast ?? [])].sort((a: IMediaCastMember, b: IMediaCastMember): number =>
                  (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
              );
              this.crew = response.credits?.crew ?? [];

              const groups = new Map<string, IMediaCrewMember[]>();
              for (const person of this.crew) {
                const department: string = person.department?.trim() || 'Other';
                if (!groups.has(department)) groups.set(department, []);
                groups.get(department)!.push(person);
              }

              this.crewGroups = [...groups]
                .sort(([a]: [string, IMediaCrewMember[]], [b]: [string, IMediaCrewMember[]]): number => a.localeCompare(b))
                .map(([department, members]: [string, IMediaCrewMember[]]): any => ({
                  department,
                  members,
                }));

              const videos: IMediaVideo[] = (response.videos ?? []).map(
                (video: IMediaVideo): IMediaVideo => ({
                  ...video,
                  site: video.site?.trim().toLowerCase() === 'youtube' ? 'YouTube' : video.site?.trim().toLowerCase() === 'vimeo' ? 'Vimeo' : video.site,
                }),
              );
              const playableVideos: IMediaVideo[] = videos.filter((video: IMediaVideo): boolean => (video.site === 'YouTube' || video.site === 'Vimeo') && !!video.key?.trim(),);
              const typedTrailers: IMediaVideo[] = playableVideos.filter((video: IMediaVideo): boolean => video.type?.trim().toLowerCase() === 'trailer',);
              const trailers: IMediaVideo[] = typedTrailers.length ? typedTrailers : playableVideos.filter((video: IMediaVideo): boolean => /\btrailer\b/i.test(video.name ?? ''),);
              this.trailer = trailers.find((video: IMediaVideo): boolean | null => video.official) ?? trailers[0] ?? null;
              this.videos = videos.filter((video: IMediaVideo): boolean => !this.trailer || video.site !== this.trailer.site || video.key !== this.trailer.key,);

              const initialState: any = response.userState ? { ...response.userState } : { ...EMPTY_USER_STATE };

              this.confirmedUserState = { ...initialState };
              this.userState = { ...initialState };
              this.details.userState = { ...initialState };
              this.setHeroBackground();
              this.cdr.markForCheck();
            }),
            catchError((error: unknown): Observable<never> => {
              this.details = null;
              this.heroBackground = '';
              this.loadError = error instanceof TimeoutError ? 'The request timed out. Please check your connection and try again' : 'Unable to load media details. Please try again';
              this.cdr.markForCheck();
              return EMPTY;
            }),
            finalize((): void => {
              this.loading = false;
              this.cdr.markForCheck();
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      ).subscribe();
  }

  private resetPage(): void {
    this.loading = true;
    this.loadError = '';
    this.actionError = '';
    this.details = null;
    this.cast = [];
    this.crew = [];
    this.crewGroups = [];
    this.videos = [];
    this.trailer = null;
    this.playingVideo = null;
    this.externalVideoLink = '';
    this.heroBackground = '';
    this.userState = { ...EMPTY_USER_STATE };
    this.confirmedUserState = { ...EMPTY_USER_STATE };
    this.cdr.markForCheck();
  }

  get isTv(): boolean {
    return this.mediaType === 'tv';
  }

  get releaseYear(): string | null {
    const date: string | null | undefined = this.details?.releaseDate;
    if (!date) return null;
    const year: string = date.substring(0, 4);
    return /^\d{4}$/.test(year) ? year : null;
  }

  get airYears(): string | null {
    const status: string | undefined = this.details?.status?.toLowerCase();
    const lastYear: string | undefined = this.details?.lastAirDate?.match(/^\d{4}/)?.[0];
    if (!this.isTv || !this.releaseYear || !lastYear || !['ended', 'canceled', 'cancelled'].includes(status ?? '')) return this.releaseYear;
    return this.releaseYear === lastYear ? lastYear : `${this.releaseYear}–${lastYear}`;
  }

  get runtimeDisplay(): string | null {
    const runtime: number | null | undefined = this.details?.runtime;
    if (runtime != null && runtime > 0) {
      const hours: number = Math.floor(runtime / 60);
      const minutes: number = runtime % 60;
      if (hours > 0 && minutes > 0) return `${hours}h ${minutes}min`;
      if (hours > 0) return `${hours}h`;
      return `${minutes}min`;
    }

    const episodeRuntime: number | undefined = this.details?.episodeRunTime?.find((value) => value > 0,);
    return episodeRuntime ? `${episodeRuntime}min / episode` : null;
  }

  private setHeroBackground(): void {
    const imageUrl: string = this.details?.backdropPath ? this.tmdbService.getImageUrl(this.details.backdropPath, 'w1280') : '/images/no-poster-featured.png';
    this.heroBackground = `url("${imageUrl}"), url("/images/no-poster-featured.png")`;
  }

  hidePersonImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.hidden = true;
  }

  async openVideo(video: IMediaVideo, dialog: HTMLDialogElement): Promise<void> {
    this.externalVideoLink = '';
    const url: string = this.videoUrl(video);
    const endpoint: string | null = video.site === 'YouTube' ? 'https://www.youtube.com/oembed' : video.site === 'Vimeo' ? 'https://vimeo.com/api/oembed.json' : null;
    if (endpoint) {
      try {
        const response: Response = await fetch(endpoint + '?url=' + encodeURIComponent(url) + '&format=json', {
          signal: AbortSignal.timeout(4000)}
        );

        if ([400, 401, 403, 404, 410].includes(response.status)) {
          this.openExternalVideo(url);
          return;
        }
      } catch {}
    }

    if (!dialog.isConnected || dialog.open) return;
    this.playingVideo = video;
    dialog.showModal();
    this.cdr.markForCheck();
  }

  openVideoSource(dialog: HTMLDialogElement): void {
    const video: IMediaVideo | null = this.playingVideo;
    if (!video) return;
    dialog.close();
    this.openExternalVideo(this.videoUrl(video));
  }

  private openExternalVideo(url: string): void {
    const tab: Window | null = window.open(url, '_blank');
    if (tab) tab.opener = null;
    else this.externalVideoLink = url;
    this.cdr.markForCheck();
  }

  videoUrl(video: IMediaVideo): string {
    if (video.site === 'YouTube') return 'https://www.youtube.com/watch?v=' + encodeURIComponent(video.key);
    if (video.site === 'Vimeo') return 'https://vimeo.com/' + encodeURIComponent(video.key);
    return ('https://www.themoviedb.org/' + (this.mediaType === 'tv' ? 'tv/' : 'movie/') + this.mediaId + '/videos');
  }

  private setupStateUpdates(): void {
    this.stateUpdates$
      .pipe(
        concatMap((request: IStateUpdateRequest): Observable<IMediaState> =>
          this.mediaService.updateState(request.mediaType, request.mediaId, request.state).pipe(
            tap((savedState: IMediaState): void => {
              if (!this.isCurrentMedia(request)) return;
              this.confirmedUserState = { ...savedState };
              if (this.pendingStateUpdates === 1) {
                this.userState = { ...savedState };
                if (this.details) this.details.userState = { ...savedState };
              }
              this.cdr.markForCheck();
            }),
            catchError((_: any): Observable<never> => {
              if (this.isCurrentMedia(request)) {
                this.actionError = 'Unable to save your changes. Please try again';
                if (this.pendingStateUpdates === 1) {
                  this.userState = { ...this.confirmedUserState };
                  if (this.details) this.details.userState = { ...this.confirmedUserState };
                }
              }
              this.cdr.markForCheck();
              return EMPTY;
            }),
            finalize((): void => {
              this.pendingStateUpdates = Math.max(0, this.pendingStateUpdates - 1);
              this.cdr.markForCheck();
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef),
      ).subscribe();
  }

  private isCurrentMedia(request: IStateUpdateRequest): boolean {
    return request.mediaType === this.mediaType && request.mediaId === this.mediaId;
  }

  toggleLibrary(): void {
    this.updateUserState({ ...this.userState, inLibrary: !this.userState.inLibrary });
  }

  toggleWatched(): void {
    this.updateUserState({ ...this.userState, watched: !this.userState.watched });
  }

  rateMedia(rating: number): void {
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) return;
    this.updateUserState({ ...this.userState, rating });
  }

  clearRating(): void {
    if (this.userState.rating === null) return;
    this.updateUserState({ ...this.userState, rating: null });
  }

  private updateUserState(nextState: IMediaState): void {
    if (!this.authService.getAccessToken()) {
      this.actionError = 'Please sign in to manage your library.';
      this.cdr.markForCheck();
      return;
    }

    this.userState = { ...nextState };
    this.actionError = '';
    this.pendingStateUpdates++;
    this.stateUpdates$.next({
      mediaType: this.mediaType,
      mediaId: this.mediaId,
      state: { ...nextState },
    });
    this.cdr.markForCheck();
  }
}
