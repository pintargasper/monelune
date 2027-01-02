import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IDiscoverMediaItem, IMediaItem, IMediaState } from '../../../../core/models/media.models';
import { MediaCard } from '../../../../shared/components/media-card/media-card';

@Component({
  selector: 'app-media-grid',
  standalone: true,
  imports: [MediaCard, RouterLink],
  templateUrl: './media-grid.html',
  styleUrl: './media-grid.scss',
})
export class MediaGrid implements AfterViewInit, OnChanges, OnDestroy {

  @Input() results: IDiscoverMediaItem[] = [];
  @Input() loading: boolean = false;
  @Input() error: boolean = false;
  @Input() page: number = 1;
  @Input() totalPages: number = 0;
  @Input() totalResults: number = 0;
  @Input() heading: string = 'Explore Titles';
  @Input() eyebrow: string = 'YOUR NEXT WATCH';
  @Input() emptyTitle: string = 'No titles found';
  @Input() emptyDescription: string = 'Try changing your search or filters';
  @Input() emptyLink: string | null = null;
  @Output() loadMore: EventEmitter<void> = new EventEmitter<void>();
  @Output() retry: EventEmitter<void> = new EventEmitter<void>();

  @ViewChild('scrollTrigger')
  private scrollTrigger!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;

  private readonly mediaItemCache: Map<string, IMediaItem> = new Map<string, IMediaItem>();
  readonly skeletonItems: number[] = Array.from({ length: 10 }, (_: unknown, index: number): number => index);

  mediaItems: IMediaItem[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['results']) return;
    this.mediaItems = this.results.map((item: IDiscoverMediaItem): IMediaItem => {
      const key: string = `${item.mediaType}-${item.id}`;
      const cachedItem: IMediaItem | undefined = this.mediaItemCache.get(key);

      if (cachedItem) {
        const currentUserState: IMediaState | null | undefined = cachedItem.userState;
        Object.assign(cachedItem, item, {
          availabilityStatus: null,
        });
        if (currentUserState !== undefined) cachedItem.userState = currentUserState;
        return cachedItem;
      }

      const mediaItem: IMediaItem = {
        ...item,
        mediaType: String(item.mediaType).toLowerCase() as 'movie' | 'tv',
        availabilityStatus: null
      };
      this.mediaItemCache.set(key, mediaItem);
      return mediaItem;
    });
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]): void => {
        if (entries[0].isIntersecting) this.loadMore.emit();
      }, { root: null, rootMargin: '400px', threshold: 0 }
    );
    this.observer.observe(this.scrollTrigger.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  get showInitialSkeleton(): boolean {
    return this.loading && this.results.length === 0;
  }

  get showLoadMore(): boolean {
    return this.loading && this.results.length > 0;
  }

  get hasMoreResults(): boolean {
    return this.page < this.totalPages;
  }
}
