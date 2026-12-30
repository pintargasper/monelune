import { AsyncPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject, SimpleChange, } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, finalize, map, Observable, of, switchMap, take } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { TmdbService } from '../../../core/services/tmdb.service';
import { MediaStatusService, MediaDisplayStatus, } from '../../../core/services/media-status.service';
import { MediaService } from '../../../core/services/media-service';
import { IMediaItem, IMediaState, MediaType } from '../../../core/models/media.models';
import { IUserResponse } from '../../../core/models/auth.models';

export type MediaCardActionType = 'library' | 'watchlist' | 'watched';

interface IMediaCardUserState {
  isInLibrary: boolean;
  isInWatchlist: boolean;
  isWatched: boolean;
  rating: number | null;
}

interface IMediaCardAction {
  action: MediaCardActionType;
  mediaId: number;
  mediaType: MediaType;
}

@Component({
  selector: 'app-media-card',
  standalone: true,
  imports: [DecimalPipe, AsyncPipe],
  templateUrl: './media-card.html',
  styleUrl: './media-card.scss',
})
export class MediaCard implements OnChanges {

  private readonly authService: AuthService = inject(AuthService);
  private readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly mediaService: MediaService = inject(MediaService);
  private readonly mediaStatusService: MediaStatusService = inject(MediaStatusService);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;
  readonly fallbackPosterUrl: string = 'images/no-poster.png';

  @Input({ required: true }) item!: IMediaItem;
  @Input() isAuthenticated: boolean = false;
  @Input() userState: IMediaCardUserState | null = null;
  @Output() userAction: EventEmitter<IMediaCardAction> = new EventEmitter<IMediaCardAction>();

  currentState: IMediaState | null = null;
  isUpdating: boolean = false;
  private hasLoadedState: boolean = false;

  get mediaType(): MediaType {
    return this.item.mediaType;
  }

  constructor() {
    this.currentUser$.pipe(map((user: IUserResponse | null): string | null => user?.id ?? null),
      distinctUntilChanged(), takeUntilDestroyed(this.destroyRef),).subscribe((): void => {
        this.hasLoadedState = false;
        this.currentState = null;
        this.cdr.markForCheck();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    const itemChange: SimpleChange = changes['item'];
    if (!(itemChange
      && (itemChange.previousValue?.id !== itemChange.currentValue?.id ||
        itemChange.previousValue?.mediaType !== itemChange.currentValue?.mediaType))) {
      return;
    }
    this.hasLoadedState = false;
    this.currentState = null;
    this.cdr.markForCheck();
  }

  get posterUrl(): string {
    return this.item.posterPath ? this.tmdbService.getImageUrl(this.item.posterPath) : this.fallbackPosterUrl;
  }

  get year(): string {
    return this.item.releaseDate?.substring(0, 4) ?? 'N/A';
  }

  get status(): MediaDisplayStatus {
    return this.mediaStatusService.getStatus(this.item.availabilityStatus);
  }

  get hasTmdbRating(): boolean {
    return this.item.voteAverage !== null && this.item.voteAverage > 0;
  }

  onPosterError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset['fallbackApplied']) {
      image.style.visibility = 'hidden';
      return;
    }
    image.dataset['fallbackApplied'] = 'true';
    image.src = this.fallbackPosterUrl;
  }

  loadUserState(): void {
    if (this.hasLoadedState || !this.authService.getAccessToken()) return;
    this.hasLoadedState = true;

    this.mediaService.getState(this.mediaType, this.item.id).pipe(take(1), takeUntilDestroyed(this.destroyRef),
      catchError((): Observable<null> => {
        this.hasLoadedState = false;
        return of(null);
      }),
    ).subscribe((state: IMediaState | null): void => {
      if (!state) return;
      this.currentState = { ...state };
      this.cdr.markForCheck();
    });
  }

  onUserAction(action: MediaCardActionType): void {
    if (this.isUpdating || !this.authService.getAccessToken() || action === 'watchlist') return;

    this.isUpdating = true;
    this.cdr.markForCheck();

    this.mediaService.getState(this.mediaType, this.item.id).pipe(take(1),
      switchMap((currentState: IMediaState): Observable<IMediaState> => {
          const updatedState: IMediaState = {
            ...currentState,
            inLibrary: action === 'library' ? !currentState.inLibrary : currentState.inLibrary,
            watched: action === 'watched' ? !currentState.watched : currentState.watched,
          };
          return this.mediaService.updateState(this.mediaType, this.item.id, updatedState);
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize((): void => {
          this.isUpdating = false;
          this.cdr.markForCheck();
      }),
    ).subscribe({
      next: (updatedState: IMediaState): void => {
        this.currentState = { ...updatedState };
        this.hasLoadedState = true;
        this.cdr.markForCheck();
        this.userAction.emit({
          action,
          mediaId: this.item.id,
          mediaType: this.mediaType,
        });
      },
      error: (error: unknown): void => {
        console.error('[MediaCard] Failed to update state:', error);
      },
    });
  }
}
