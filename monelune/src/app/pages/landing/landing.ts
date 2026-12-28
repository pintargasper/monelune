import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TmdbService } from '../../core/services/tmdb.service';
import { ITmdbMovie, ITmdbResponse, ITmdbTvShow } from '../../core/models/TmdbResponse';

interface ILibraryStats {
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

  trendingMovies: ITmdbMovie[] = [];
  trendingTvShows: ITmdbTvShow[] = [];
  nowPlayingMovies: ITmdbMovie[] = [];
  upcomingMovies: ITmdbMovie[] = [];
  onTheAirTvShows: ITmdbTvShow[] = [];
  airingSoonTvShows: ITmdbTvShow[] = [];

  nowPlayingMovieIds: Set<number> = new Set<number>();
  upcomingMovieIds: Set<number> = new Set<number>();
  onTheAirTvShowIds: Set<number> = new Set<number>();
  airingSoonTvShowIds: Set<number> = new Set<number>();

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
      next: (response: ITmdbResponse<ITmdbMovie>): void => {
        this.trendingMovies = response.results.slice(0, 5);
        this.moviesLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.moviesLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private loadTrendingTvShows(): void {
    this.tmdbService.getTrendingTvShows().subscribe({
      next: (response: ITmdbResponse<ITmdbTvShow>): void => {
        this.trendingTvShows = response.results.slice(0, 5);
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private loadNowPlayingMovies(): void {
    this.tmdbService.getNowPlayingMovies().subscribe({
      next: (response: ITmdbResponse<ITmdbMovie>): void => {
        this.nowPlayingMovies = response.results;
        this.nowPlayingMovieIds = new Set(this.nowPlayingMovies.map((item: ITmdbMovie): number => item.id),);
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.nowPlayingMovies = [];
        this.nowPlayingMovieIds.clear();
        this.cdr.markForCheck();
      },
    });
  }

  private loadUpcomingMovies(): void {
    this.tmdbService.getUpcomingMovies().subscribe({
      next: (response: ITmdbResponse<ITmdbMovie>): void => {
        this.upcomingMovies = response.results;
        this.upcomingMovieIds = new Set(this.upcomingMovies.map((item: ITmdbMovie): number => item.id),);
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.upcomingMovies = [];
        this.upcomingMovieIds.clear();
        this.cdr.markForCheck();
      },
    });
  }

  private loadOnTheAirTvShows(): void {
    this.tmdbService.getOnTheAirTvShows().subscribe({
      next: (response: ITmdbResponse<ITmdbTvShow>): void => {
        this.onTheAirTvShows = response.results;
        this.onTheAirTvShowIds = new Set(this.onTheAirTvShows.map((item: ITmdbTvShow): number => item.id),);
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.onTheAirTvShows = [];
        this.onTheAirTvShowIds.clear();
        this.cdr.markForCheck();
      },
    });
  }

  private loadAiringSoonTvShows(): void {
    this.tmdbService.getAiringTodayTvShows().subscribe({
      next: (response: ITmdbResponse<ITmdbTvShow>): void => {
        this.airingSoonTvShows = response.results;
        this.airingSoonTvShowIds = new Set(this.airingSoonTvShows.map((item: ITmdbTvShow): number => item.id),);
        this.cdr.markForCheck();
      },
      error: (_: unknown): void => {
        this.airingSoonTvShows = [];
        this.airingSoonTvShowIds.clear();
        this.cdr.markForCheck();
      },
    });
  }

  getMovieCinemaStatus(movie: ITmdbMovie): 'now-playing' | 'coming-soon' | null {
    if (this.nowPlayingMovieIds.has(movie.id)) return 'now-playing';
    if (this.upcomingMovieIds.has(movie.id)) return 'coming-soon';

    return null;
  }

  getTvShowAiringStatus(tvShow: ITmdbTvShow): 'now-airing' | 'coming-soon' | null {
    if (this.airingSoonTvShowIds.has(tvShow.id)) return 'coming-soon';
    if (this.onTheAirTvShowIds.has(tvShow.id)) return 'now-airing';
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
