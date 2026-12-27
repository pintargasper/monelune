import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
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
  imports: [RouterLink, DecimalPipe],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnInit {
  readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  trendingMovies: TmdbMovie[] = [];
  trendingTvShows: TmdbTvShow[] = [];
  nowPlayingMovies: TmdbMovie[] = [];
  upcomingMovies: TmdbMovie[] = [];
  onTheAirTvShows: TmdbTvShow[] = [];
  airingSoonTvShows: TmdbTvShow[] = [];
  moviesLoading: boolean = true;
  tvShowsLoading: boolean = true;

  libraryStats: LibraryStats = {
    movies: 0,
    tvShows: 0,
    watched: 0,
    progress: '0',
  };

  ngOnInit(): void {
    this.initializeLibraryStats();

    this.loadTrendingMovies();
    this.loadTrendingTvShows();
    this.loadNowPlayingMovies();
    this.loadUpcomingMovies();
    this.loadOnTheAirTvShows();
    this.loadAiringSoonTvShows();
  }

  private initializeLibraryStats(): void {
    const movies: number = this.randomInt(80, 100);
    const tvShows: number = this.randomInt(20, 40);
    const totalTitles: number = movies + tvShows;

    const watched: number = this.randomInt(
      Math.floor(totalTitles * 0.4),
      Math.floor(totalTitles * 0.89),
    );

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
        this.trendingMovies = response.results.slice(0, 5);
        this.moviesLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.moviesLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private loadTrendingTvShows(): void {
    this.tmdbService.getTrendingTvShows().subscribe({
      next: (response: TmdbResponse<TmdbTvShow>): void => {
        this.trendingTvShows = response.results.slice(0, 5);
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private loadNowPlayingMovies(): void {
    this.tmdbService.getNowPlayingMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.nowPlayingMovies = response.results;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.nowPlayingMovies = [];
        this.cdr.markForCheck();
      },
    });
  }

  private loadUpcomingMovies(): void {
    this.tmdbService.getUpcomingMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.upcomingMovies = response.results;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.upcomingMovies = [];
        this.cdr.markForCheck();
      },
    });
  }

  private loadOnTheAirTvShows(): void {
    this.tmdbService.getOnTheAirTvShows().subscribe({
      next: (response: TmdbResponse<TmdbTvShow>): void => {
        this.onTheAirTvShows = response.results;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.onTheAirTvShows = [];
        this.cdr.markForCheck();
      },
    });
  }

  private loadAiringSoonTvShows(): void {
    this.tmdbService.getAiringSoonTvShows().subscribe({
      next: (response: TmdbResponse<TmdbTvShow>): void => {
        this.airingSoonTvShows = response.results;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.airingSoonTvShows = [];
        this.cdr.markForCheck();
      },
    });
  }

  getMovieCinemaStatus(movie: TmdbMovie): 'now-playing' | 'coming-soon' | null {
    if (this.nowPlayingMovies.some((item: TmdbMovie): boolean => item.id === movie.id)) {
      return 'now-playing';
    }

    if (this.upcomingMovies.some((item: TmdbMovie): boolean => item.id === movie.id)) {
      return 'coming-soon';
    }
    return null;
  }

  getTvShowAiringStatus(tvShow: TmdbTvShow): 'now-airing' | 'coming-soon' | null {
    if (this.onTheAirTvShows.some((item: TmdbTvShow): boolean => item.id === tvShow.id)) {
      return 'now-airing';
    }

    if (this.airingSoonTvShows.some((item: TmdbTvShow): boolean => item.id === tvShow.id)) {
      return 'coming-soon';
    }
    return null;
  }

  getMoviePoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }

  getTvShowPoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }

  getYear(date: string): string {
    return date ? date.substring(0, 4) : 'N/A';
  }
}
