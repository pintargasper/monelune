import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, NavigationStart, Params, Router } from '@angular/router';
import { Subject, Subscription, debounceTime, distinctUntilChanged, filter, finalize, Observable, } from 'rxjs';
import { TmdbService } from '../../core/services/tmdb.service';
import { IDiscoverMediaItem, IDiscoverPageResponse, IDiscoverParams, } from '../../core/models/media.models';
import { DiscoverNavigationStateService, IDiscoverNavigationSnapshot, } from '../../core/services/navigation-state.service';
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
export class Discover implements OnInit, OnDestroy {

  private readonly tmdbService: TmdbService = inject(TmdbService);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly router: Router = inject(Router);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private readonly searchSubject: Subject<string> = new Subject<string>();
  private readonly navigationState: DiscoverNavigationStateService = inject(DiscoverNavigationStateService);

  private readonly allowedSorts: string[] = [
    'popularity.desc', 'popularity.asc', 'vote_average.desc',
    'vote_average.asc', 'release_date.desc', 'release_date.asc', 'title.asc',
  ];

  private navigationSubscription?: Subscription;
  private restoreSnapshot: IDiscoverNavigationSnapshot | null = null;
  private routeSubscription?: Subscription;
  private searchSubscription?: Subscription;
  private requestSubscription?: Subscription;
  private requestId: number = 0;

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
    this.initializeSearch();
    this.restoreSnapshot = this.navigationState.consume();
    this.initializeNavigationTracking();
    this.initializeQueryParams();
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    this.searchSubscription?.unsubscribe();
    this.requestSubscription?.unsubscribe();
    this.navigationSubscription?.unsubscribe();
    this.searchSubject.complete();
  }

  private initializeNavigationTracking(): void {
    this.navigationSubscription = this.router.events.pipe(filter((event: any): event is NavigationStart => event instanceof NavigationStart))
      .subscribe((event: NavigationStart): void => {
        const isMediaDetailsRoute: boolean = /^\/discover\/(movie|tv)\/\d+/.test(event.url);
        if (isMediaDetailsRoute) {
          this.navigationState.save({
            type: this.type,
            results: [...this.results],
            page: this.page,
            totalPages: this.totalPages,
            totalResults: this.totalResults,
            scrollY: window.scrollY,
          });
          return;
        }
        this.navigationState.clear();
      });
  }

  private restoreDiscoverPosition(scrollY: number): void {
    this.cdr.detectChanges();
    requestAnimationFrame((): void => {
      requestAnimationFrame((): void => {
        window.scrollTo({
          top: scrollY,
          left: 0,
          behavior: 'instant',
        });
      });
    });
  }

  private initializeQueryParams(): void {
    this.routeSubscription = this.route.queryParams.subscribe((params: Params): void => {
      this.type = this.parseType(params['type']);
      this.query = this.parseQuery(params['query']);
      this.filters = {
        genreId: this.parseNumber(params['genreId'] ?? params['genre']),
        year: this.parseYear(params['year']),
        minRating: this.parseRating(params['minRating']),
        sortBy: this.parseSort(params['sortBy'] ?? params['sort']),
      };

      if (this.restoreSnapshot) {
        const snapshot: IDiscoverNavigationSnapshot = this.restoreSnapshot;
        this.restoreSnapshot = null;
        this.results = snapshot.results;
        this.page = snapshot.page;
        this.totalPages = snapshot.totalPages;
        this.totalResults = snapshot.totalResults;
        this.loading = false;
        this.error = false;
        this.restoreDiscoverPosition(snapshot.scrollY);
        return;
      }
      this.loadDiscover();
    });
  }

  private parseType(value: unknown): DiscoverType {
    const type: string = String(value ?? 'all').toLowerCase();
    if (type === 'movie' || type === 'tv') return type;
    return 'all';
  }

  private parseQuery(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
  }

  private parseNumber(value: unknown): number | null {
    if (value === undefined || value === null || value === '') return null;
    const number: number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : null;
  }

  private parseYear(value: unknown): number | null {
    const year: number | null = this.parseNumber(value);
    return year !== null && year >= 1870 && year <= 2100 ? year : null;
  }

  private parseRating(value: unknown): number | null {
    if (value === undefined || value === null || value === '') return null;
    const rating: number = Number(value);
    return Number.isFinite(rating) && rating >= 0 && rating <= 10 ? rating : null;
  }

  private parseSort(value: unknown): string {
    if (!value) return 'popularity.desc';
    if (value === 'trending') return 'popularity.desc';
    if (value === 'rating') return 'vote_average.desc';

    const sort: string = String(value);
    return this.allowedSorts.includes(sort) ? sort : 'popularity.desc';
  }

  private initializeSearch(): void {
    this.searchSubscription = this.searchSubject.pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((query: string): void => {
        this.query = query.trim();
        this.updateUrl();
      });
  }

  onSearchChange(query: string): void {
    this.query = query;
    this.searchSubject.next(query);
  }

  onTypeChange(type: DiscoverType): void {
    if (this.type === type) return;
    this.type = type;
    if (type === 'all') {
      this.filters = {
        ...this.filters,
        genreId: null,
      };
    }
    this.updateUrl();
  }

  onFiltersChange(filters: IDiscoverFilters): void {
    this.filters = { ...filters };
    if (this.type === 'all') this.filters.genreId = null;
    this.updateUrl();
  }

  onResetFilters(): void {
    this.filters = {
      genreId: null,
      year: null,
      minRating: null,
      sortBy: 'popularity.desc',
    };
    this.query = '';
    this.searchSubject.next('');
    this.updateUrl();
  }

  private updateUrl(): void {
    const queryParams: Params = {
      type: this.type,
    };

    const normalizedQuery: string = this.query.trim();
    if (normalizedQuery) queryParams['query'] = normalizedQuery;
    if (!normalizedQuery && this.filters.genreId !== null && this.type !== 'all') queryParams['genreId'] = this.filters.genreId;
    if (this.filters.year !== null && (!normalizedQuery || this.type !== 'all')) queryParams['year'] = this.filters.year;
    if (!normalizedQuery && this.filters.minRating !== null) queryParams['minRating'] = this.filters.minRating;
    if (!normalizedQuery && this.filters.sortBy !== 'popularity.desc') queryParams['sortBy'] = this.filters.sortBy;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl: true,
    }).then((_: boolean): null => null);
  }

  private loadDiscover(): void {
    this.cancelCurrentRequest();
    this.page = 1;
    this.results = [];
    this.totalPages = 0;
    this.totalResults = 0;
    this.loading = true;
    this.error = false;

    const currentRequestId: number = ++this.requestId;
    this.requestSubscription = this.fetchDiscover(1).pipe(finalize((): void => {
      if (currentRequestId !== this.requestId) return;
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (response: IDiscoverPageResponse): void => {
        if (currentRequestId !== this.requestId) return;
        this.handleResponse(response, false);
      },
      error: (): void => {
        if (currentRequestId !== this.requestId) return;
        this.error = true;
        this.cdr.markForCheck();
      }
    });
  }

  private loadNextPage(): void {
    if (this.loading || this.error || this.totalPages === 0 || this.page >= this.totalPages) return;
    const currentRequestId: number = ++this.requestId;

    this.loading = true;
    this.error = false;

    this.requestSubscription = this.fetchDiscover(this.page + 1).pipe(finalize((): void => {
      if (currentRequestId !== this.requestId) return;
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (response: IDiscoverPageResponse): void => {
        if (currentRequestId !== this.requestId) return;
        this.handleResponse(response, true);
      },
      error: (): void => {
        if (currentRequestId !== this.requestId) return;
        this.error = true;
        this.cdr.markForCheck();
      }
    });
  }

  private fetchDiscover(page: number): Observable<IDiscoverPageResponse> {
    const params: IDiscoverParams = {
      type: this.type,
      page,
    };

    const normalizedQuery: string = this.query.trim();
    if (normalizedQuery) {
      params.query = normalizedQuery;
      if (this.filters.year !== null) params.year = this.filters.year;
      return this.tmdbService.getDiscoverPage(params);
    }
    params.sortBy = this.filters.sortBy;

    if (this.filters.genreId !== null && this.type !== 'all') params.genreId = this.filters.genreId;
    if (this.filters.year !== null) params.year = this.filters.year;
    if (this.filters.minRating !== null) params.minRating = this.filters.minRating;
    return this.tmdbService.getDiscoverPage(params);
  }

  onLoadMore(): void {
    this.loadNextPage();
  }

  private handleResponse(response: IDiscoverPageResponse, append: boolean): void {
    const newResults: IDiscoverMediaItem[] = response.results ?? [];
    this.results = append ? [...this.results, ...newResults] : newResults;
    this.page = response.page ?? 1;
    this.totalPages = response.totalPages ?? 0;
    this.totalResults = response.totalResults ?? 0;
    this.cdr.markForCheck();
  }

  private cancelCurrentRequest(): void {
    this.requestId++;
    this.requestSubscription?.unsubscribe();
    this.requestSubscription = undefined;
  }
}
