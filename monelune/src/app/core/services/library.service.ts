import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { API_CONFIG, ILibrary } from '../config/api.config';
import { IDiscoverPageResponse, ILibraryPageParams, ILibraryStats, LibraryMediaType, } from '../models/media.models';

@Injectable({
  providedIn: 'root',
})
export class LibraryService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly coreUrl: string = API_CONFIG.coreUrl;
  private readonly libraryEndpoint: ILibrary = API_CONFIG.media.library;
  private readonly libraryChangedSubject: Subject<void> = new Subject<void>();
  readonly libraryChanged$: Observable<void> = this.libraryChangedSubject.asObservable();

  notifyLibraryChanged(): void {
    this.libraryChangedSubject.next();
  }

  getLibraryPage(params: ILibraryPageParams): Observable<IDiscoverPageResponse> {
    const httpParams: HttpParams = new HttpParams()
      .set('filter', params.filter)
      .set('mediaType', params.mediaType)
      .set('page', params.page);
    return this.http.get<IDiscoverPageResponse>(`${this.coreUrl}${this.libraryEndpoint.core}`, {
      params: httpParams,
    });
  }

  getLibraryStats(mediaType: LibraryMediaType): Observable<ILibraryStats> {
    const httpParams: HttpParams = new HttpParams().set('mediaType', mediaType);
    return this.http.get<ILibraryStats>(`${this.coreUrl}${this.libraryEndpoint.stats}`, {
      params: httpParams,
    });
  }
}
