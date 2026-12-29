import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {

  @Input({ required: true }) type!: 'all' | 'movie' | 'tv';
  @Input() query: string = '';
  @Output() typeChange: EventEmitter<"all" | "movie" | "tv"> = new EventEmitter<'all' | 'movie' | 'tv'>();
  @Output() searchChange: EventEmitter<string> = new EventEmitter<string>();

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchChange.emit(input.value);
  }

  onTypeChange(type: 'all' | 'movie' | 'tv'): void {
    this.typeChange.emit(type);
  }
}
