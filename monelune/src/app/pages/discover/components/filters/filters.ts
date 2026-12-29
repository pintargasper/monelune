import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DiscoverType, IDiscoverFilters } from '../../discover';

interface IGenreOption {
  id: number;
  name: string;
}

interface IOptions {
  value: string;
  label: string;
}

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [],
  templateUrl: './filters.html',
  styleUrl: './filters.scss',
})
export class Filters {

  @Input({ required: true }) filters!: IDiscoverFilters;
  @Input({ required: true }) type!: DiscoverType;
  @Input() searchActive: boolean = false;
  @Output() filtersChange: EventEmitter<IDiscoverFilters> = new EventEmitter<IDiscoverFilters>();
  @Output() reset: EventEmitter<void> = new EventEmitter<void>();

  readonly movieGenres: IGenreOption[] = [
    { id: 28, name: 'Action' },
    { id: 12, name: 'Adventure' },
    { id: 16, name: 'Animation' },
    { id: 35, name: 'Comedy' },
    { id: 80, name: 'Crime' },
    { id: 99, name: 'Documentary' },
    { id: 18, name: 'Drama' },
    { id: 10751, name: 'Family' },
    { id: 14, name: 'Fantasy' },
    { id: 36, name: 'History' },
    { id: 27, name: 'Horror' },
    { id: 10402, name: 'Music' },
    { id: 9648, name: 'Mystery' },
    { id: 10749, name: 'Romance' },
    { id: 878, name: 'Science Fiction' },
    { id: 10770, name: 'TV Movie' },
    { id: 53, name: 'Thriller' },
    { id: 10752, name: 'War' },
    { id: 37, name: 'Western' },
  ];

  readonly tvGenres: IGenreOption[] = [
    { id: 10759, name: 'Action & Adventure' },
    { id: 16, name: 'Animation' },
    { id: 35, name: 'Comedy' },
    { id: 80, name: 'Crime' },
    { id: 99, name: 'Documentary' },
    { id: 18, name: 'Drama' },
    { id: 10751, name: 'Family' },
    { id: 10762, name: 'Kids' },
    { id: 9648, name: 'Mystery' },
    { id: 10763, name: 'News' },
    { id: 10764, name: 'Reality' },
    { id: 10765, name: 'Sci-Fi & Fantasy' },
    { id: 10766, name: 'Soap' },
    { id: 10767, name: 'Talk' },
    { id: 10768, name: 'War & Politics' },
    { id: 37, name: 'Western' },
  ];

  readonly years: number[] = Array.from(
    { length: new Date().getFullYear() - 1870 + 1 },
    (_: unknown, index: number): number => new Date().getFullYear() - index,
  );

  readonly sortOptions: IOptions[] = [
    { value: 'popularity.desc', label: 'Most Popular' },
    { value: 'popularity.asc', label: 'Least Popular' },
    { value: 'vote_average.desc', label: 'Highest Rated' },
    { value: 'vote_average.asc', label: 'Lowest Rated' },
    { value: 'release_date.desc', label: 'Newest First' },
    { value: 'release_date.asc', label: 'Oldest First' },
    { value: 'title.asc', label: 'Title A–Z' },
  ];

  get genres(): IGenreOption[] {
    if (this.type === 'movie') return this.movieGenres;
    if (this.type === 'tv') return this.tvGenres;
    return [];
  }

  get genreDisabled(): boolean {
    return this.type === 'all' || this.searchActive;
  }

  get ratingDisabled(): boolean {
    return this.searchActive;
  }

  get yearDisabled(): boolean {
    return this.searchActive && this.type === 'all';
  }

  get sortDisabled(): boolean {
    return this.searchActive;
  }

  get hasActiveFilters(): boolean {
    return (
      this.filters.genreId !== null ||
      this.filters.year !== null ||
      this.filters.minRating !== null ||
      this.filters.sortBy !== 'popularity.desc'
    );
  }

  onGenreChange(event: Event): void {
    const value: string = (event.target as HTMLSelectElement).value;
    this.updateFilters({
      genreId: value ? Number(value) : null,
    });
  }

  onYearChange(event: Event): void {
    const value: string = (event.target as HTMLSelectElement).value;
    this.updateFilters({
      year: value ? Number(value) : null,
    });
  }

  onRatingChange(event: Event): void {
    const value: string = (event.target as HTMLSelectElement).value;
    this.updateFilters({
      minRating: value ? Number(value) : null,
    });
  }

  onSortChange(event: Event): void {
    const value: string = (event.target as HTMLSelectElement).value;
    this.updateFilters({
      sortBy: value,
    });
  }

  private updateFilters(changes: Partial<IDiscoverFilters>): void {
    this.filtersChange.emit({
      ...this.filters,
      ...changes,
    });
  }

  onReset(): void {
    this.reset.emit();
  }
}
