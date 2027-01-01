import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG, IMediaEndpoints } from '../config/IApiConfig';
import { IDiscoverPageResponse, HomePageResponse, IDiscoverParams, IMediaData, MediaType, } from '../models/media.models';
import { IMediaDetails } from '../models/media-details.model';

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

  getMediaPage(type: MediaType): Observable<IMediaData> {
    return this.http.get<IMediaData>(`${this.coreUrl}${this.mediaEndpoints[type]}`);
  }

  getMediaDetails(type: MediaType, id: number): Observable<IMediaDetails> {
    return this.http.get<IMediaDetails>(`${this.coreUrl}${this.mediaEndpoints[type]}/${id}`);
  }

  getDiscoverPage(params: IDiscoverParams): Observable<IDiscoverPageResponse> {
    let httpParams: HttpParams = new HttpParams();

    if (params.type !== undefined) httpParams = httpParams.set('type', params.type);
    if (params.query?.trim()) httpParams = httpParams.set('query', params.query.trim());
    if (params.genreId !== undefined) httpParams = httpParams.set('genreId', params.genreId);
    if (params.year !== undefined) httpParams = httpParams.set('year', params.year);
    if (params.minRating !== undefined) httpParams = httpParams.set('minRating', params.minRating);
    if (params.sortBy !== undefined) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.page !== undefined) httpParams = httpParams.set('page', params.page);

    return this.http.get<IDiscoverPageResponse>(`${this.coreUrl}${this.mediaEndpoints.discover}`, {
      params: httpParams,
    });
  }

  getImageUrl(path: string | null, size: string = 'w500'): string {
    if (!path) return 'assets/images/no-poster.png';
    return `${this.imageBaseUrl}/${size}${path}`;
  }
}
