import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../enviroments/environment';
import { TmdbMovie, TmdbTvShow, TmdbResponse, TmdbGenresResponse } from '../models/TmdbResponse';
import { MediaItem, MediaData, MediaType } from '../models/MediaResponse';

interface MediaResponse<T> {
  featured: TmdbResponse<T>;
  trending: TmdbResponse<T>;
  current: TmdbResponse<T>;
  upcoming: TmdbResponse<T>;
  topRated: TmdbResponse<T>;
  genres: TmdbGenresResponse;
}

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

  private readonly defaultParams: HttpParams = new HttpParams().set('language', 'en-US').set('page', 1);

  getTrendingMovies(): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}/trending/movie/week`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getTrendingTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/trending/tv/week`, {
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

  getOnTheAirTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/tv/on_the_air`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getAiringSoonTvShows(): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}/tv/airing_today`, {
      headers: this.headers,
      params: this.defaultParams,
    });
  }

  getMediaPage(type: MediaType): Observable<MediaData> {
    if (type === 'movie') {
      return forkJoin({
        featured: this.getMovieCollection('/movie/popular'),
        trending: this.getMovieCollection('/trending/movie/week'),
        current: this.getMovieCollection('/movie/now_playing'),
        upcoming: this.getMovieCollection('/movie/upcoming'),
        topRated: this.getMovieCollection('/movie/top_rated'),
        genres: this.getGenres('/genre/movie/list'),
      }).pipe(map((response: MediaResponse<any>): MediaData =>
            this.buildMediaPageData(
              response.featured.results,
              response.trending.results,
              response.current.results,
              response.upcoming.results,
              response.topRated.results,
              response.genres.genres,
              'movie',
              ),
          ),
        );
    }

    return forkJoin({
      featured: this.getTvCollection('/tv/popular'),
      trending: this.getTvCollection('/trending/tv/week'),
      current: this.getTvCollection('/tv/on_the_air'),
      upcoming: this.getTvCollection('/tv/airing_today'),
      topRated: this.getTvCollection('/tv/top_rated'),
      genres: this.getGenres('/genre/tv/list'),
    }).pipe(map((response: MediaResponse<any>): MediaData =>
          this.buildMediaPageData(
            response.featured.results,
            response.trending.results,
            response.current.results,
            response.upcoming.results,
            response.topRated.results,
            response.genres.genres,
            'tv',
        ),
      ),
    );
  }

  private getMovieCollection(endpoint: string): Observable<TmdbResponse<TmdbMovie>> {
    return this.http.get<TmdbResponse<TmdbMovie>>(`${this.baseUrl}${endpoint}`, {
      headers: this.headers,
      params: this.defaultParams,
    }).pipe(catchError((): Observable<TmdbResponse<TmdbMovie>> => of(this.emptyResponse<TmdbMovie>())));
  }

  private getTvCollection(endpoint: string): Observable<TmdbResponse<TmdbTvShow>> {
    return this.http.get<TmdbResponse<TmdbTvShow>>(`${this.baseUrl}${endpoint}`, {
      headers: this.headers,
      params: this.defaultParams,
    }).pipe(catchError((): Observable<TmdbResponse<TmdbTvShow>> => of(this.emptyResponse<TmdbTvShow>())),);
  }

  private getGenres(endpoint: string): Observable<TmdbGenresResponse> {
    return this.http.get<TmdbGenresResponse>(`${this.baseUrl}${endpoint}`, {
      headers: this.headers,
      params: this.defaultParams,
    }).pipe(catchError((): Observable<{ genres: never[] }> => of({ genres: [] })));
  }

  private emptyResponse<T>(): TmdbResponse<T> {
    return {
      page: 1,
      results: [],
      total_pages: 0,
      total_results: 0,
    };
  }

  private buildMediaPageData(
    featured: TmdbMovie[] | TmdbTvShow[],
    trending: TmdbMovie[] | TmdbTvShow[],
    current: TmdbMovie[] | TmdbTvShow[],
    upcoming: TmdbMovie[] | TmdbTvShow[],
    topRated: TmdbMovie[] | TmdbTvShow[],
    genres: { id: number; name: string }[],
    type: MediaType,
  ): MediaData {
    const currentItems: MediaItem[] = current.map((item: TmdbMovie | TmdbTvShow): MediaItem => this.normalizeMedia(item, type));
    const upcomingItems: MediaItem[] = upcoming.map((item: TmdbMovie | TmdbTvShow): MediaItem => this.normalizeMedia(item, type),);
    return {
      featured: featured.length ? this.normalizeMedia(featured[0], type) : null,
      trending: trending.slice(0, 5).map((item: TmdbMovie | TmdbTvShow): MediaItem => this.normalizeMedia(item, type)),
      current: currentItems,
      upcoming: upcomingItems,
      topRated: topRated.slice(0, 5).map((item: TmdbMovie | TmdbTvShow): MediaItem => this.normalizeMedia(item, type)),
      genres,
    };
  }

  private normalizeMedia(item: TmdbMovie | TmdbTvShow, type: MediaType): MediaItem {
    if (type === 'movie') {
      const movie = item as TmdbMovie;
      return {
        id: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        backdropPath: movie.backdrop_path,
        overview: movie.overview,
        releaseDate: movie.release_date,
        voteAverage: movie.vote_average,
      };
    }

    const tvShow = item as TmdbTvShow;
    return {
      id: tvShow.id,
      title: tvShow.name,
      posterPath: tvShow.poster_path,
      backdropPath: tvShow.backdrop_path ?? null,
      overview: tvShow.overview ?? '',
      releaseDate: tvShow.first_air_date,
      voteAverage: tvShow.vote_average,
    };
  }

  getImageUrl(path: string | null, size: string = 'w500'): string {
    if (!path) return 'assets/images/no-poster.png';
    return `${this.imageBaseUrl}/${size}${path}`;
  }
}
