import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TmdbService } from '../../core/services/tmdb.service';
import { HomePageResponse, IMediaItem, MediaType } from '../../core/models/media.models';
import { MediaCard } from '../../shared/components/media-card/media-card';
import { PageScrollService } from '../../core/services/page-scroll.service';

interface ILibraryStats {
  movies: number;
  tvShows: number;
  watched: number;
  progress: string;
}

interface ISections {
  type: MediaType | undefined;
  title: string;
  eyebrow: string;
  description: string;
  link: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, MediaCard],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnInit {

  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private readonly pageScroll: PageScrollService = inject(PageScrollService);
  readonly tmdbService: TmdbService = inject(TmdbService);

  readonly trendingSections: ISections[] = [
    { type: 'movie', title: 'Movies', eyebrow: "WHAT'S POPULAR", description: "Discover movies everyone's talking about", link: '/movies' },
    { type: 'tv', title: 'TV Shows', eyebrow: 'WORTH THE WATCH', description: 'Stories that keep you coming back for more', link: '/tv-shows' }
  ] as const;

  trendingMovies: IMediaItem[] = [];
  trendingTvShows: IMediaItem[] = [];
  moviesLoading: boolean = true;
  tvShowsLoading: boolean = true;

  libraryStats: ILibraryStats = {
    movies: 0,
    tvShows: 0,
    watched: 0,
    progress: '0'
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
      progress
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
        this.pageScroll.markPageReady('/');
      },
      error: (_: unknown): void => {
        this.trendingMovies = [];
        this.trendingTvShows = [];
        this.moviesLoading = false;
        this.tvShowsLoading = false;
        this.cdr.markForCheck();
        this.pageScroll.markPageReady('/');
      }
    });
  }

  getTvShowPoster(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }
}
