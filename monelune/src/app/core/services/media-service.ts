import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from '../config/IApiConfig';
import { IMediaState, MediaType } from '../models/media.models';

interface IMediaLibraryRequest {
  mediaType: MediaType;
  tmdbId: number;
  inLibrary: boolean;
  watched: boolean;
  rating: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class MediaService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly coreUrl: string = API_CONFIG.coreUrl;
  private readonly libraryEndpoint: string = API_CONFIG.media.library;

  updateState(mediaType: MediaType, tmdbId: number, state: IMediaState): Observable<IMediaState> {
    const request: IMediaLibraryRequest = {
      mediaType,
      tmdbId,
      inLibrary: state.inLibrary,
      watched: state.watched,
      rating: state.rating,
    };
    return this.http.put<void>(`${this.coreUrl}${this.libraryEndpoint}`, request).pipe(map((): IMediaState => ({ ...state })));
  }
}
