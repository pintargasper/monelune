import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../enviroments/environment';
import { TmdbMovie, TmdbTvShow, TmdbResponse } from '../models/TmdbResponse';

@Injectable({
  providedIn: 'root',
})
export class TmdbService {

  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = environment.tmdb.baseUrl;
  private readonly imageBaseUrl: string = environment.tmdb.imageBaseUrl;

  private readonly headers: HttpHeaders = new HttpHeaders({
    Authorization: `Bearer ${environment.tmdb.accessToken}`,
    accept: 'application/json',
  });

  getTrendingMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/trending/movie/week`, {
      headers: this.headers,
      params: {
        language: 'en-US',
      },
    });
  }

  getTrendingTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/trending/tv/week`, {
      headers: this.headers,
      params: {
        language: 'en-US',
      },
    });
  }

  getImageUrl(path: string | null, size: string = 'w500'): string {
    if (!path) return 'assets/images/no-poster.png';
    return `${this.imageBaseUrl}/${size}${path}`;
  }
}
