import { Injectable } from '@angular/core';
import { IDiscoverMediaItem, MediaType } from '../models/media.models';

export interface IDiscoverNavigationSnapshot {
  type: 'all' | MediaType;
  results: IDiscoverMediaItem[];
  page: number;
  totalPages: number;
  totalResults: number;
  scrollY: number;
}

@Injectable({
  providedIn: 'root',
})
export class DiscoverNavigationStateService {

  private snapshot: IDiscoverNavigationSnapshot | null = null;

  save(snapshot: IDiscoverNavigationSnapshot): void {
    this.snapshot = snapshot;
  }

  consume(): IDiscoverNavigationSnapshot | null {
    const snapshot: IDiscoverNavigationSnapshot | null = this.snapshot;
    this.snapshot = null;
    return snapshot;
  }

  clear(): void {
    this.snapshot = null;
  }
}
