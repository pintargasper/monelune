import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Data, RouterLink } from '@angular/router';
import { TmdbService } from '../../core/services/tmdb.service';
import { MediaDisplayStatus, MediaStatusService } from '../../core/services/media-status.service';
import { MEDIA_CONFIG, IMediaConfig } from './media.config';
import { IMediaItem, IMediaData, MediaType, IDiscoverParams } from '../../core/models/media.models';
import { MediaCard } from '../../shared/components/media-card/media-card';
import { PageScrollService } from '../../core/services/page-scroll.service';

type IQuery = Pick<IDiscoverParams, 'type' | 'sortBy'> & { type: MediaType };

interface ISection {
  description: string;
  eyebrow: string;
  items: IMediaItem[];
  key: string;
  query: IQuery;
  title: string;
}

@Component({
  selector: 'app-media',
  standalone: true,
  imports: [RouterLink, DecimalPipe, MediaCard],
  templateUrl: './media.html',
  styleUrl: './media.scss',
})
export class Media implements OnInit {

  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private readonly pageScroll: PageScrollService = inject(PageScrollService);
  readonly tmdbService: TmdbService = inject(TmdbService);
  readonly mediaStatusService: MediaStatusService = inject(MediaStatusService);

  mediaType: MediaType = 'movie';
  config: IMediaConfig = MEDIA_CONFIG.movie;
  featured: IMediaItem | null = null;
  trending: IMediaItem[] = [];
  current: IMediaItem[] = [];
  upcoming: IMediaItem[] = [];
  topRated: IMediaItem[] = [];
  genres: IMediaData['genres'] = [];
  featuredBackdrop: string = '';
  loading: boolean = true;

  sections: ReturnType<Media['buildSections']> = [];

  private buildSections(): ISection[] {
    return [
      { key: 'trending', eyebrow: "WHAT'S POPULAR", title: this.config.trendingTitle, description: this.config.trendingDescription, items: this.trending, query: { type: this.mediaType, sortBy: 'popularity.desc' }},
      { key: 'current', eyebrow: this.config.currentEyebrow, title: this.config.currentTitle, description: this.config.currentDescription, items: this.current.slice(0, 5), query: { type: this.mediaType }},
      { key: 'upcoming', eyebrow: this.config.upcomingEyebrow, title: this.config.upcomingTitle, description: this.config.upcomingDescription, items: this.upcoming.slice(0, 5), query: { type: this.mediaType }},
      { key: 'topRated', eyebrow: 'THE BEST OF ENTERTAINMENT', title: this.config.topRatedTitle, description: this.config.topRatedDescription, items: this.topRated, query: { type: this.mediaType, sortBy: 'vote_average.desc' } },
    ];
  }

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
    const path: string = this.mediaType === 'tv' ? '/tv-shows' : '/movies';
    this.loading = true;
    this.featured = null;
    this.featuredBackdrop = '';
    this.trending = [];
    this.current = [];
    this.upcoming = [];
    this.topRated = [];
    this.genres = [];
    this.sections = this.buildSections();

    this.tmdbService.getMediaPage(this.mediaType).subscribe({
      next: (response: IMediaData): void => {
        this.featured = response.featured;
        this.trending = response.trending ?? [];
        this.current = response.current ?? [];
        this.upcoming = response.upcoming ?? [];
        this.topRated = response.topRated ?? [];
        this.sections = this.buildSections();
        this.genres = response.genres ?? [];
        this.setFeaturedBackdrop();
        this.loading = false;
        this.cdr.markForCheck();
        this.pageScroll.markPageReady(path);
      },
      error: (_: unknown): void => {
        this.loading = false;
        this.cdr.markForCheck();
        this.pageScroll.markPageReady(path);
      }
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

  getMediaStatus(item: IMediaItem): MediaDisplayStatus {
    return this.mediaStatusService.getStatus(item.availabilityStatus);
  }

  getYear(date: string | null | undefined): string {
    return date ? date.substring(0, 4) : 'N/A';
  }
}
