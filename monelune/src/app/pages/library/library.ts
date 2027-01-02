import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Observable, Subscription, finalize, forkJoin, map } from 'rxjs';
import { IDiscoverMediaItem, IDiscoverPageResponse, ILibraryPageParams, ILibraryStats, LibraryFilter, LibraryMediaType, MediaType } from '../../core/models/media.models';
import { LibraryService } from '../../core/services/library.service';
import { MediaGrid } from '../discover/components/media-grid/media-grid';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [MediaGrid],
  templateUrl: './library.html',
  styleUrl: './library.scss',
})
export class Library implements OnInit, OnDestroy {

  private readonly libraryService: LibraryService = inject(LibraryService);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly router: Router = inject(Router);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  private librarySubscription?: Subscription;
  private statsSubscription?: Subscription;
  private routeSubscription?: Subscription;
  private libraryChangedSubscription?: Subscription;
  private libraryRequestId: number = 0;
  private statsRequestId: number = 0;
  private initialized: boolean = false;

  filter: LibraryFilter = 'all';
  mediaType: LibraryMediaType = 'all';
  results: IDiscoverMediaItem[] = [];
  stats: ILibraryStats | null = null;

  page: number = 1;
  totalPages: number = 0;
  totalResults: number = 0;
  loading: boolean = true;
  error: boolean = false;
  statsLoading: boolean = true;
  statsError: boolean = false;
  refreshing: boolean = false;
  switching: boolean = false;
  statsRefreshing: boolean = false;

  ngOnInit(): void {
    this.libraryChangedSubscription = this.libraryService.libraryChanged$.subscribe((): void => {
      this.refreshLibrary();
    });

    this.routeSubscription = this.route.queryParamMap.subscribe((params: ParamMap): void => {
      const requestedFilter: string | null = params.get('filter');
      const requestedMediaType: string | null = params.get('mediaType');
      const validFilters: LibraryFilter[] = ['all', 'library', 'watched', 'ratings'];
      const validMediaTypes: LibraryMediaType[] = ['all', 'movie', 'tv'];

      const nextFilter: LibraryFilter = validFilters.includes(requestedFilter as LibraryFilter) ? (requestedFilter as LibraryFilter) : 'all';
      const nextMediaType: LibraryMediaType = validMediaTypes.includes(requestedMediaType as LibraryMediaType,) ? (requestedMediaType as LibraryMediaType) : 'all';
      const firstInitialization: boolean = !this.initialized;

      const filtersChanged: boolean = this.filter !== nextFilter || this.mediaType !== nextMediaType;
      const mediaTypeChanged: boolean = this.mediaType !== nextMediaType;

      this.filter = nextFilter;
      this.mediaType = nextMediaType;

      if (firstInitialization || filtersChanged) {
        this.initialized = true;
        this.loadLibrary(false, !firstInitialization && this.results.length > 0);
      }
      if (firstInitialization || mediaTypeChanged) this.loadLibraryStats();
    });
  }

  ngOnDestroy(): void {
    this.libraryRequestId++;
    this.statsRequestId++;
    this.librarySubscription?.unsubscribe();
    this.statsSubscription?.unsubscribe();
    this.routeSubscription?.unsubscribe();
    this.libraryChangedSubscription?.unsubscribe();
  }

  onFilterChange(filter: LibraryFilter): void {
    if (this.filter === filter) return;
    this.updateUrl(filter, this.mediaType);
  }

  onMediaTypeChange(mediaType: LibraryMediaType): void {
    if (this.mediaType === mediaType) return;
    this.updateUrl(this.filter, mediaType);
  }

  private updateUrl(filter: LibraryFilter, mediaType: LibraryMediaType): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        filter: filter === 'all' ? null : filter,
        mediaType: mediaType === 'all' ? null : mediaType,
      },
      queryParamsHandling: 'merge',
    }).then((_: boolean): null => null);
  }

  private loadLibrary(preserveResults: boolean = false, keepVisible: boolean = false): void {
    this.cancelLibraryRequest();
    this.switching = keepVisible;

    const requestedPageCount: number = preserveResults ? Math.max(this.page, 1) : 1;
    if (!preserveResults) {
      this.page = 1;
      this.totalPages = 0;
      this.totalResults = 0;
      if (!keepVisible) this.results = [];
      this.loading = true;
      this.refreshing = false;
    } else this.refreshing = true;

    this.error = false;

    const requestId: number = ++this.libraryRequestId;
    const requests: Observable<IDiscoverPageResponse>[] = Array.from(
      { length: requestedPageCount },
      (_: unknown, index: number): Observable<IDiscoverPageResponse> =>
        this.fetchLibrary(index + 1),
    );

    this.librarySubscription = forkJoin(requests).pipe(map((responses: IDiscoverPageResponse[]): IDiscoverPageResponse => {
      const lastResponse: IDiscoverPageResponse = responses[responses.length - 1];
      const refreshedResults: IDiscoverMediaItem[] = responses.flatMap((response: IDiscoverPageResponse): IDiscoverMediaItem[] => response.results ?? []);
      return {
        ...lastResponse,
        results: refreshedResults,
        page: Math.min(requestedPageCount, lastResponse.totalPages ?? requestedPageCount),
      };
    }), finalize((): void => {
      if (requestId !== this.libraryRequestId) return;
      this.loading = false;
      this.refreshing = false;
      this.switching = false;
      this.cdr.markForCheck();
    })
    ).subscribe({
      next: (response: IDiscoverPageResponse): void => {
        if (requestId !== this.libraryRequestId) return;
        this.handleResponse(response, false);
      },
      error: (): void => {
        if (requestId !== this.libraryRequestId) return;
        if (keepVisible) this.results = [];
        this.error = !preserveResults;
        this.cdr.markForCheck();
      }
    });
  }

  private loadNextPage(): void {
    if (this.loading || this.refreshing || this.totalPages === 0 || this.page >= this.totalPages) return;

    const requestId: number = ++this.libraryRequestId;
    const nextPage: number = this.page + 1;

    this.loading = true;
    this.error = false;

    this.librarySubscription = this.fetchLibrary(nextPage).pipe(finalize((): void => {
      if (requestId !== this.libraryRequestId) return;
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (response: IDiscoverPageResponse): void => {
        if (requestId !== this.libraryRequestId) return;
        this.handleResponse(response, true);
      },
      error: (): void => {
        if (requestId !== this.libraryRequestId) return;
        this.error = true;
        this.cdr.markForCheck();
      }
    });
  }

  private fetchLibrary(page: number): Observable<IDiscoverPageResponse> {
    const params: ILibraryPageParams = {
      filter: this.filter,
      mediaType: this.mediaType,
      page,
    };
    return this.libraryService.getLibraryPage(params);
  }

  onLoadMore(): void {
    if (this.error) return;
    this.loadNextPage();
  }

  onRetryLibrary(): void {
    this.error = false;
    if (this.results.length) this.loadNextPage();
    else this.loadLibrary();
  }

  private handleResponse(response: IDiscoverPageResponse, append: boolean): void {
    const newResults: IDiscoverMediaItem[] = (response.results ?? []).map(
      (item: IDiscoverMediaItem): IDiscoverMediaItem => ({
        ...item,
        mediaType: String(item.mediaType).toLowerCase() as MediaType,
      }),
    );

    this.results = append ? [...this.results, ...newResults] : newResults;
    this.page = response.page ?? 1;
    this.totalPages = response.totalPages ?? 0;
    this.totalResults = response.totalResults ?? 0;
    this.cdr.markForCheck();
  }

  private cancelLibraryRequest(): void {
    this.libraryRequestId++;
    this.librarySubscription?.unsubscribe();
    this.librarySubscription = undefined;
  }

  private refreshLibrary(): void {
    if (!this.initialized) return;
    this.loadLibrary(true);
    this.loadLibraryStats(true);
  }

  private loadLibraryStats(preserveStats: boolean = false): void {
    this.cancelStatsRequest();

    if (!preserveStats) {
      this.stats = null;
      this.statsLoading = true;
      this.statsRefreshing = false;
    } else this.statsRefreshing = true;

    this.statsError = false;

    const requestId: number = ++this.statsRequestId;
    this.statsSubscription = this.libraryService.getLibraryStats(this.mediaType).pipe(finalize((): void => {
      if (requestId !== this.statsRequestId) return;
      this.statsLoading = false;
      this.statsRefreshing = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (response: ILibraryStats): void => {
        if (requestId !== this.statsRequestId) return;
        this.stats = response;
        this.cdr.markForCheck();
      },
      error: (): void => {
        if (requestId !== this.statsRequestId) return;
        this.statsError = this.stats === null;
        this.cdr.markForCheck();
      }
    });
  }

  onRetryStats(): void {
    this.loadLibraryStats();
  }

  private cancelStatsRequest(): void {
    this.statsRequestId++;
    this.statsSubscription?.unsubscribe();
    this.statsSubscription = undefined;
  }
}
