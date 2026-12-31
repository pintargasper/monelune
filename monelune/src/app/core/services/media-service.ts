import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { API_CONFIG, ILibrary } from '../config/IApiConfig';
import { IMediaState, MediaType } from '../models/media.models';
import { LibraryService } from './library.service';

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
  private readonly libraryService: LibraryService = inject(LibraryService);
  private readonly coreUrl: string = API_CONFIG.coreUrl;
  private readonly libraryEndpoint: ILibrary = API_CONFIG.media.library;

  updateState(mediaType: MediaType, tmdbId: number, state: IMediaState): Observable<IMediaState> {
    const request: IMediaLibraryRequest = {
      mediaType,
      tmdbId,
      inLibrary: state.inLibrary,
      watched: state.watched,
      rating: state.rating,
    };

    return this.http.put<void>(`${this.coreUrl}${this.libraryEndpoint.core}`, request).pipe(tap((): void => {
      this.libraryService.notifyLibraryChanged();
    }), map((): IMediaState => ({ ...state })));
  }
}
