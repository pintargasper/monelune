import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { TmdbService } from '../../core/services/tmdb.service';
import { TmdbMovie, TmdbGenre, TmdbResponse, TmdbGenresResponse, } from '../../core/models/TmdbResponse';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './movies.html',
  styleUrl: './movies.scss',
})
export class Movies implements OnInit {
  readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  featuredMovie: TmdbMovie | null = null;
  trendingMovies: TmdbMovie[] = [];
  nowPlayingMovies: TmdbMovie[] = [];
  upcomingMovies: TmdbMovie[] = [];
  topRatedMovies: TmdbMovie[] = [];
  movieGenres: TmdbGenre[] = [];

  featuredBackdrop: string = '';
  trendingLoading: boolean = true;
  nowPlayingLoading: boolean = true;
  upcomingLoading: boolean = true;
  topRatedLoading: boolean = true;
  genresLoading: boolean = true;

  ngOnInit(): void {
    this.loadMovies();
    this.loadGenres();
  }

  private loadMovies(): void {
    this.tmdbService.getPopularMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.featuredMovie = response.results[0] ?? null;
        if (this.featuredMovie?.backdrop_path) {
          this.featuredBackdrop = `url("${this.tmdbService.getImageUrl(this.featuredMovie.backdrop_path, 'w1280')}")`;
        }
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.cdr.markForCheck();
      },
    });

    this.tmdbService.getTrendingMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.trendingMovies = response.results.slice(0, 5);
        this.trendingLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.trendingLoading = false;
        this.cdr.markForCheck();
      },
    });

    this.tmdbService.getNowPlayingMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.nowPlayingMovies = response.results.slice(0, 5);
        this.nowPlayingLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.nowPlayingLoading = false;
        this.cdr.markForCheck();
      },
    });

    this.tmdbService.getUpcomingMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.upcomingMovies = response.results.slice(0, 5);
        this.upcomingLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.upcomingLoading = false;
        this.cdr.markForCheck();
      },
    });

    this.tmdbService.getTopRatedMovies().subscribe({
      next: (response: TmdbResponse<TmdbMovie>): void => {
        this.topRatedMovies = response.results.slice(0, 5);
        this.topRatedLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.topRatedLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private loadGenres(): void {
    this.tmdbService.getMovieGenres().subscribe({
      next: (response: TmdbGenresResponse): void => {
        this.movieGenres = response.genres;
        this.genresLoading = false;
        this.cdr.markForCheck();
      },
      error: (_: any): void => {
        this.genresLoading = false;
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

  getYear(date: string): string {
    return date ? date.substring(0, 4) : 'N/A';
  }
}
