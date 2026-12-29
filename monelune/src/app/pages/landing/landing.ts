import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TmdbService } from '../../core/services/tmdb.service';
import { MediaDisplayStatus, MediaStatusService } from '../../core/services/media-status.service';
import { HomePageResponse, IMediaItem } from '../../core/models/media.models';
import { MediaCard } from '../../shared/components/media-card/media-card';

interface ILibraryStats {
  movies: number;
  tvShows: number;
  watched: number;
  progress: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, DecimalPipe, MediaCard],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnInit {

  readonly tmdbService: TmdbService = inject(TmdbService);
  readonly mediaStatusService: MediaStatusService = inject(MediaStatusService);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  trendingMovies: IMediaItem[] = [];
  trendingTvShows: IMediaItem[] = [];
  moviesLoading: boolean = true;
  tvShowsLoading: boolean = true;

  libraryStats: ILibraryStats = {
    movies: 0,
    tvShows: 0,
    watched: 0,
    progress: '0',
  };

  ngOnInit(): void {
    this.initializeLibraryStats();
    this.loadHomePage();
  }

  private initializeLibraryStats(): void {
    const movies: number = this.randomInt(80, 100);
    const tvShows: number = this.randomInt(20, 40);
    const totalTitles: number = movies + tvShows;
    const watched: number = this.randomInt(Math.floor(totalTitles * 0.4), Math.floor(totalTitles * 0.89),);

    const progress: string = ((watched / totalTitles) * 100).toFixed(2);
    this.libraryStats = {
      movies,
      tvShows,
      watched,
      progress,
    };
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private loadHomePage(): void {
    this.tmdbService.getHomePage().subscribe({
      next: (response: HomePageResponse): void => {
        this.trendingMovies = response.trendingMovies ?? [];
        this.trendingTvShows = response.trendingTvShows ?? [];
        this.moviesLoading = false;
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.trendingMovies = [];
        this.trendingTvShows = [];
        this.moviesLoading = false;
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  getMediaStatus(item: IMediaItem): MediaDisplayStatus {
    return this.mediaStatusService.getStatus(item.availabilityStatus);
  }

  getMoviePoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }

  getTvShowPoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }

  getYear(date: string | null | undefined): string {
    return date ? date.substring(0, 4) : 'N/A';
  }
}
