import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, finalize, Observable, } from 'rxjs';
import { TmdbService } from '../../core/services/tmdb.service';
import { IDiscoverMediaItem, IDiscoverPageResponse, IDiscoverParams, } from '../../core/models/media.models';
import { MediaGrid } from './components/media-grid/media-grid';
import { Filters } from './components/filters/filters';
import { Header } from './components/header/header';

export type DiscoverType = 'all' | 'movie' | 'tv';

export interface IDiscoverFilters {
  genreId: number | null;
  year: number | null;
  minRating: number | null;
  sortBy: string;
}

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [Header, Filters, MediaGrid],
  templateUrl: './discover.html',
  styleUrl: './discover.scss',
})
export class Discover implements OnInit {

  private readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly router: Router = inject(Router);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private readonly searchSubject: Subject<string> = new Subject<string>();

  type: DiscoverType = 'all';
  query: string = '';

  filters: IDiscoverFilters = {
    genreId: null,
    year: null,
    minRating: null,
    sortBy: 'popularity.desc',
  };

  results: IDiscoverMediaItem[] = [];

  page: number = 1;
  totalPages: number = 0;
  totalResults: number = 0;

  loading: boolean = true;
  error: boolean = false;

  ngOnInit(): void {
    this.initializeQueryParams();
    this.initializeSearch();
    this.loadDiscover();
  }

  private initializeQueryParams(): void {
    this.route.queryParams.subscribe((params: Params): void => {
      const type: any = params['type'];

      this.type = type === 'movie' || type === 'tv' || type === 'all' ? type : 'all';
      this.query = params['query'] ?? '';

      const sort: any = params['sort'];
      if (sort === 'trending') this.filters.sortBy = 'popularity.desc';
      else if (sort === 'rating') this.filters.sortBy = 'vote_average.desc';
      else if (sort) this.filters.sortBy = sort;

      const genre: number = Number(params['genre']);
      this.filters.genreId = Number.isInteger(genre) && genre > 0 ? genre : null;
      this.page = 1;
    });
  }

  private initializeSearch(): void {
    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged(), switchMap((query: string): Observable<IDiscoverPageResponse> => {
      this.query = query;
      this.page = 1;
      return this.fetchDiscover(1);
    })).subscribe((response: IDiscoverPageResponse): void => {
      this.handleResponse(response, false);
    });
  }

  onSearchChange(query: string): void {
    this.searchSubject.next(query);
  }

  onTypeChange(type: DiscoverType): void {
    if (this.type === type) return;
    this.type = type;
    this.page = 1;
    this.updateUrl();
    this.loadDiscover();
  }

  onFiltersChange(filters: IDiscoverFilters): void {
    this.filters = { ...filters };
    this.loadDiscover();
  }

  onLoadMore(): void {
    if (this.loading || this.error || this.totalPages === 0 || this.page >= this.totalPages) return;
    this.loadNextPage();
  }

  private loadDiscover(): void {
    this.page = 1;
    this.results = [];
    this.totalPages = 0;
    this.totalResults = 0;
    this.loading = true;
    this.error = false;

    this.fetchDiscover(1).pipe(finalize((): void => {
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (response: IDiscoverPageResponse): void => {
        this.handleResponse(response, false);
      },
      error: (): void => {
        this.error = true;
        this.cdr.markForCheck();
      },
    });
  }

  private loadNextPage(): void {
    const nextPage: number = this.page + 1;
    this.loading = true;
    this.error = false;

    this.fetchDiscover(nextPage).pipe(finalize((): void => {
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (response: IDiscoverPageResponse): void => {
        this.handleResponse(response, true);
      },
      error: (): void => {
        this.error = true;
        this.cdr.markForCheck();
      },
    });
  }

  private fetchDiscover(page: number): Observable<IDiscoverPageResponse> {
    const params: IDiscoverParams = {
      type: this.type,
      page,
      sortBy: this.filters.sortBy,
    };

    if (this.query.trim()) params.query = this.query.trim();
    else {
      if (this.filters.genreId !== null) params.genreId = this.filters.genreId;
      if (this.filters.year !== null && this.type !== 'all') params.year = this.filters.year;
      if (this.filters.minRating !== null) params.minRating = this.filters.minRating;
    }
    return this.tmdbService.getDiscoverPage(params);
  }

  private handleResponse(response: IDiscoverPageResponse, append: boolean): void {
    const newResults: IDiscoverMediaItem[] = response.results ?? [];
    this.results = append ? [...this.results, ...newResults] : newResults;
    this.page = response.page ?? 1;
    this.totalPages = response.totalPages ?? 0;
    this.totalResults = response.totalResults ?? 0;
    this.cdr.markForCheck();
  }

  private updateUrl(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        type: this.type,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    }).then((_: boolean): null => null);
  }

  onResetFilters(): void {
    this.filters = {
      genreId: null,
      year: null,
      minRating: null,
      sortBy: 'popularity.desc',
    };
    this.query = '';
    this.loadDiscover();
  }
}
