import { Component, Input, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TmdbService } from '../../../core/services/tmdb.service';
import { MediaStatusService, MediaDisplayStatus, } from '../../../core/services/media-status.service';
import { IMediaItem, MediaType } from '../../../core/models/media.models';

export interface MediaCardUserState {
  isInLibrary: boolean;
  isInWatchlist: boolean;
  isWatched: boolean;
  rating: number | null;
}

@Component({
  selector: 'app-media-card',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  templateUrl: './media-card.html',
  styleUrl: './media-card.scss',
})
export class MediaCard {
  private readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly mediaStatusService: MediaStatusService = inject(MediaStatusService);

  @Input({ required: true }) item!: IMediaItem;
  @Input() mediaType: MediaType = 'movie';
  @Input() isAuthenticated: boolean = false;
  @Input() userState: MediaCardUserState | null = null;

  get posterUrl(): string {
    return this.tmdbService.getImageUrl(this.item.posterPath);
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

  get hasUserRating(): boolean {
    return this.userState?.rating !== null && this.userState?.rating !== undefined;
  }
}
