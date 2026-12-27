import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TmdbService } from '../../core/services/tmdb.service';
import { TmdbMovie, TmdbResponse, TmdbTvShow } from '../../core/models/TmdbResponse';

interface LibraryStats {
  movies: number;
  tvShows: number;
  watched: number;
  progress: string;
}

@Component({
  selector: 'app-landing',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnInit {

  private readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  trendingMovies: TmdbMovie[] = [];
  trendingTvShows: TmdbTvShow[] = [];
  moviesLoading: boolean = true;
  tvShowsLoading: boolean = true;
  moviesError: string | null = null;
  tvShowsError: string | null = null;

  libraryStats: LibraryStats = {
    movies: 0,
    tvShows: 0,
    watched: 0,
    progress: "0",
  };

  ngOnInit(): void {
    this.initializeLibraryStats();

    this.loadTrendingMovies();
    this.loadTrendingTvShows();
  }

  private initializeLibraryStats(): void {
    const movies: number = this.randomInt(80, 200);
    const tvShows: number = this.randomInt(20, 80);
    const totalTitles: number = movies + tvShows;

    const watched: number = this.randomInt(Math.floor(totalTitles * 0.4), Math.floor(totalTitles * 0.89));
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

  private loadTrendingMovies(): void {
    this.tmdbService.getTrendingMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.trendingMovies = response.results.slice(0, 4);
        this.moviesLoading = false;
        this.cdr.markForCheck();
      },
      error: (error: unknown): void => {
        console.error('Failed to load trending movies:', error);
        this.moviesError = 'Unable to load trending movies';
        this.moviesLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private loadTrendingTvShows(): void {
    this.tmdbService.getTrendingTvShows().subscribe({
      next: (response: TmdbResponse<TmdbTvShow>): void => {
        this.trendingTvShows = response.results.slice(0, 4);
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
      error: (error: unknown): void => {
        console.error('Failed to load trending TV shows:', error);
        this.tvShowsError = 'Unable to load trending TV shows';
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  getMoviePoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }

  getTvShowPoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }
}
