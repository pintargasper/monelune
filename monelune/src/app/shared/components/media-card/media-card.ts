import { AsyncPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Observable } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { TmdbService } from '../../../core/services/tmdb.service';
import { MediaStatusService, MediaDisplayStatus, } from '../../../core/services/media-status.service';
import { MediaService } from '../../../core/services/media-service';
import { IMediaItem, IMediaState, MediaType } from '../../../core/models/media.models';
import { IUserResponse } from '../../../core/models/auth.models';
import { RouterLink } from '@angular/router';

export type MediaCardActionType = 'library' | 'watchlist' | 'watched';

interface IMediaCardAction {
  action: MediaCardActionType;
  mediaId: number;
  mediaType: MediaType;
}

@Component({
  selector: 'app-media-card',
  standalone: true,
  imports: [DecimalPipe, AsyncPipe, RouterLink],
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
  @Input() type?: MediaType;
  @Output() userAction: EventEmitter<IMediaCardAction> = new EventEmitter<IMediaCardAction>();

  currentState: IMediaState | null = null;
  isUpdating: boolean = false;

  get mediaType(): MediaType {
    return this.type ?? (String(this.item.mediaType).toLowerCase() === 'tv' ? 'tv' : 'movie');
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['item']) return;
    this.currentState = this.item.userState ? { ...this.item.userState } : null;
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

  onUserAction(action: MediaCardActionType): void {
    if (this.isUpdating || !this.authService.getAccessToken() || action === 'watchlist') {
      console.warn('[MediaCard] Action blocked.');
      return;
    }

    const previousState: IMediaState = {
      inLibrary: this.currentState?.inLibrary ?? false,
      watched: this.currentState?.watched ?? false,
      rating: this.currentState?.rating ?? null,
    };

    const updatedState: IMediaState = {
      ...previousState,
      inLibrary: action === 'library' ? !previousState.inLibrary : previousState.inLibrary,
      watched: action === 'watched' ? !previousState.watched : previousState.watched,
    };

    this.setState(updatedState);
    this.isUpdating = true;
    this.cdr.detectChanges();

    this.mediaService.updateState(this.mediaType, this.item.id, updatedState).pipe(takeUntilDestroyed(this.destroyRef), finalize((): void => {
      this.isUpdating = false;
      this.cdr.detectChanges();
    })).subscribe({
      next: (state: IMediaState): void => {
        this.setState(state);
        this.userAction.emit({
          action,
          mediaId: this.item.id,
          mediaType: this.mediaType,
        });
        this.cdr.detectChanges();
      },
      error: (_: unknown): void => {
        this.setState(previousState);
        this.cdr.detectChanges();
      }
    });
  }

  private setState(state: IMediaState): void {
    this.currentState = { ...state };
    this.item.userState = { ...state };
    this.cdr.markForCheck();
  }
}
