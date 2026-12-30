import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { TmdbService } from '../../../core/services/tmdb.service';
import { MediaStatusService, MediaDisplayStatus, } from '../../../core/services/media-status.service';
import { IMediaItem, MediaType } from '../../../core/models/media.models';
import { Observable } from 'rxjs';
import { IUserResponse } from '../../../core/models/auth.models';

export type MediaCardActionType = 'library' | 'watchlist' | 'watched';

export interface MediaCardUserState {
  isInLibrary: boolean;
  isInWatchlist: boolean;
  isWatched: boolean;
  rating: number | null;
}

export interface MediaCardAction {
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
export class MediaCard {

  private readonly authService: AuthService = inject(AuthService);
  private readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly mediaStatusService: MediaStatusService = inject(MediaStatusService);
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;
  readonly fallbackPosterUrl: string = 'images/no-poster.png';

  @Input({ required: true }) item!: IMediaItem;
  @Input() mediaType: MediaType = 'movie';
  @Input() isAuthenticated: boolean = false;
  @Input() userState: MediaCardUserState | null = null;
  @Output() userAction: EventEmitter<MediaCardAction> = new EventEmitter<MediaCardAction>();

  get posterUrl(): string {
    return this.item.posterPath ? this.tmdbService.getImageUrl(this.item.posterPath) : this.fallbackPosterUrl;
  }

  get year(): string {
    return this.item.releaseDate ? this.item.releaseDate.substring(0, 4) : 'N/A';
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
    this.userAction.emit({
      action,
      mediaId: this.item.id,
      mediaType: this.mediaType,
    });
  }
}
