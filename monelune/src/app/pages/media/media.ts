import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Data, RouterLink } from '@angular/router';
import { TmdbService } from '../../core/services/tmdb.service';

import { MEDIA_CONFIG, IMediaConfig } from './media.config';
import { IMediaItem, MediaData, MediaStatus, MediaType } from '../../core/models/MediaResponse';

@Component({
  selector: 'app-media',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './media.html',
  styleUrl: './media.scss',
})
export class Media implements OnInit {

  readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  mediaType: MediaType = 'movie';
  config: IMediaConfig = MEDIA_CONFIG.movie;
  featured: IMediaItem | null = null;

  trending: IMediaItem[] = [];
  current: IMediaItem[] = [];
  upcoming: IMediaItem[] = [];
  topRated: IMediaItem[] = [];

  genres: MediaData['genres'] = [];

  featuredBackdrop: string = '';
  currentIds: Set<number> = new Set<number>();
  upcomingIds: Set<number> = new Set<number>();
  loading: boolean = true;

  ngOnInit(): void {
    this.route.data.subscribe((data: Data): void => {
      const type = data['mediaType'] as MediaType;
      if (type !== 'movie' && type !== 'tv') return;
      this.mediaType = type;
      this.config = MEDIA_CONFIG[type];
      this.loadMedia();
    });
  }

  private loadMedia(): void {
    this.loading = true;
    this.featured = null;
    this.featuredBackdrop = '';
    this.trending = [];
    this.current = [];
    this.upcoming = [];
    this.topRated = [];
    this.genres = [];
    this.currentIds.clear();
    this.upcomingIds.clear();

    this.tmdbService.getMediaPage(this.mediaType).subscribe({
      next: (response: MediaData): void => {
        this.featured = response.featured;
        this.trending = response.trending;
        this.current = response.current;
        this.upcoming = response.upcoming;
        this.topRated = response.topRated;
        this.genres = response.genres;
        this.currentIds = new Set(this.current.map((item: IMediaItem): number => item.id));
        this.upcomingIds = new Set(this.upcoming.map((item: IMediaItem): number => item.id));
        this.setFeaturedBackdrop();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private setFeaturedBackdrop(): void {
    if (!this.featured?.backdropPath) {
      this.featuredBackdrop = '';
      return;
    }
    const imageUrl: string = this.tmdbService.getImageUrl(this.featured.backdropPath, 'w1280');
    this.featuredBackdrop = `url("${imageUrl}")`;
  }

  getMediaStatus(item: IMediaItem): MediaStatus {
    if (this.mediaType === 'tv' && this.upcomingIds.has(item.id)) return 'upcoming';
    if (this.currentIds.has(item.id)) return 'current';
    if (this.upcomingIds.has(item.id)) return 'upcoming';
    return null;
  }

  getYear(date: string): string {
    return date ? date.substring(0, 4) : 'N/A';
  }
}
