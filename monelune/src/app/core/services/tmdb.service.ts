import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_CONFIG, IMediaEndpoints } from '../config/IApiConfig';
import { HomePageResponse, MediaData, MediaType } from '../models/media.models';

@Injectable({
  providedIn: 'root',
})
export class TmdbService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly coreUrl: string = API_CONFIG.coreUrl;
  private readonly mediaEndpoints: IMediaEndpoints = API_CONFIG.media;
  private readonly imageBaseUrl: string = API_CONFIG.imageBaseUrl;

  getHomePage(): Observable<HomePageResponse> {
    return this.http.get<HomePageResponse>(`${this.coreUrl}${this.mediaEndpoints.home}`);
  }

  getMediaPage(type: MediaType): Observable<MediaData> {
    return this.http.get<MediaData>(`${this.coreUrl}${this.mediaEndpoints[type]}`);
  }

  getImageUrl(path: string | null, size: string = 'w500'): string {
    if (!path) return 'assets/images/no-poster.png';
    return `${this.imageBaseUrl}/${size}${path}`;
  }
}
