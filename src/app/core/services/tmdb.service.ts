import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../enviroments/environment';
import { TmdbMovie, TmdbTvShow, TmdbResponse, TmdbGenresResponse } from '../models/TmdbResponse';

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

  private readonly defaultParams: HttpParams = new HttpParams()
    .set('language', 'en-US')
    .set('page', 1);

  getTrendingMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/trending/movie/week`, {
      headers: this.headers,
      params: { language: 'en-US' },
    });
  }

  getPopularMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/movie/popular`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getNowPlayingMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/movie/now_playing`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getUpcomingMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/movie/upcoming`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getTopRatedMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/movie/top_rated`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getMovieGenres(): Observable<TmdbGenresResponse> {
    return this.http.get<TmdbGenresResponse>(`${this.baseUrl}/genre/movie/list`, {
      headers: this.headers,
      params: { language: 'en-US' },
    });
  }

  getTrendingTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/trending/tv/week`, {
      headers: this.headers,
      params: { language: 'en-US' },
    });
  }

  getOnTheAirTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/tv/on_the_air`, {
      headers: this.headers,
    });
  }

  getAiringSoonTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/tv/airing_soon`, {
      headers: this.headers,
    });
  }

  getImageUrl(path: string | null, size: string = 'w500'): string {
    if (!path) return 'assets/images/no-poster.png';
    return `${this.imageBaseUrl}/${size}${path}`;
  }
}
