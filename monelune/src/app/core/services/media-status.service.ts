import { Injectable } from '@angular/core';
import { AvailabilityStatus } from '../models/media.models';

export type MediaDisplayStatus = 'NOW IN CINEMAS' | 'NOW AIRING' | 'COMING SOON' | 'AIRING SOON' | null;

@Injectable({
  providedIn: 'root',
})
export class MediaStatusService {
  getStatus(status: AvailabilityStatus): MediaDisplayStatus {
    switch (status) {
      case 'IN_CINEMAS':
        return 'NOW IN CINEMAS';
      case 'AIRING_TODAY':
        return 'NOW AIRING';
      case 'COMING_SOON':
        return 'COMING SOON';
      case 'AIRING_SOON':
        return 'AIRING SOON';
      default:
        return null;
    }
  }
}
