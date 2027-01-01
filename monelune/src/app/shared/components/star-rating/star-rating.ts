import { Component, input, InputSignal, output, OutputEmitterRef } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  templateUrl: './star-rating.html',
  styleUrl: './star-rating.scss',
})
export class StarRating {

  readonly value: InputSignal<number | null> = input<number | null>(null);
  readonly ratingChange: OutputEmitterRef<number | null> = output<number | null>();
  readonly stars: number[] = [1, 2, 3, 4, 5];

  fill(star: number): number {
    const value: number = this.value() ?? 0;
    return value >= star * 2 ? 100 : value >= star * 2 - 1 ? 50 : 0;
  }
}
