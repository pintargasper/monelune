import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild, } from '@angular/core';
import { IDiscoverMediaItem, IMediaItem } from '../../../../core/models/media.models';
import { MediaCard } from '../../../../shared/components/media-card/media-card';

@Component({
  selector: 'app-media-grid',
  standalone: true,
  imports: [MediaCard],
  templateUrl: './media-grid.html',
  styleUrl: './media-grid.scss',
})
export class MediaGrid implements AfterViewInit, OnDestroy {

  @Input() results: IDiscoverMediaItem[] = [];
  @Input() loading: boolean = false;
  @Input() error: boolean = false;
  @Input() page: number = 1;
  @Input() totalPages: number = 0;
  @Input() totalResults: number = 0;
  @Output() loadMore: EventEmitter<void> = new EventEmitter<void>();

  @ViewChild('scrollTrigger')
  private scrollTrigger!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;

  readonly skeletonItems: number[] = Array.from({ length: 10 }, (_: unknown, index: number): number => index);

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]): void => {
        if (entries[0].isIntersecting) this.loadMore.emit();
      },
      {
        root: null,
        rootMargin: '400px',
        threshold: 0,
      },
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

  toMediaItem(item: IDiscoverMediaItem): IMediaItem {
    return {
      ...item,
      availabilityStatus: null,
    };
  }
}
