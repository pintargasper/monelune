package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.model.Tmdb;
import org.jetbrains.annotations.Contract;
import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TmdbService {

    private static final String LANGUAGE = "en-US";
    private static final int LIMIT = 5;
    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbMovie>> MOVIES = new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow>> TV_SHOWS = new ParameterizedTypeReference<>() {};

    private final RestClient client;

    public TmdbService(RestClient client) {
        this.client = client;
    }

    public Tmdb.HomePageResponse getHomePage() {
        List<Tmdb.TmdbMovie> trendingMovies = fetch("/trending/movie/week", MOVIES);
        List<Tmdb.TmdbTvShow> trendingTvShows = fetch("/trending/tv/week", TV_SHOWS);
        Set<Integer> nowPlayingMovieIds = movieIds(fetch("/movie/now_playing", MOVIES));
        Set<Integer> upcomingMovieIds = movieIds(fetch("/movie/upcoming", MOVIES));
        Set<Integer> onTheAirTvShowIds = tvShowIds(fetch("/tv/on_the_air", TV_SHOWS));
        Set<Integer> airingTodayTvShowIds = tvShowIds(fetch("/tv/airing_today", TV_SHOWS));
        return new Tmdb.HomePageResponse(mapMovies(trendingMovies, nowPlayingMovieIds, upcomingMovieIds), mapTvShows(trendingTvShows, onTheAirTvShowIds, airingTodayTvShowIds));
    }

    public Tmdb.MediaPageResponse getMoviePage() {
        List<Tmdb.TmdbMovie> popular = fetch("/movie/popular", MOVIES);
        List<Tmdb.TmdbMovie> trending = fetch("/trending/movie/week", MOVIES);
        List<Tmdb.TmdbMovie> nowPlaying = fetch("/movie/now_playing", MOVIES);
        List<Tmdb.TmdbMovie> upcoming = fetch("/movie/upcoming", MOVIES);
        List<Tmdb.TmdbMovie> topRated = fetch("/movie/top_rated", MOVIES);

        Set<Integer> nowPlayingIds = movieIds(nowPlaying);
        Set<Integer> upcomingIds = movieIds(upcoming);
        return new Tmdb.MediaPageResponse(
                popular.stream().findFirst().map(movie -> mapMovie(movie, getMovieStatus(movie.id(), nowPlayingIds, upcomingIds))).orElse(null),
                mapMovies(trending, nowPlayingIds, upcomingIds),
                mapMovies(nowPlaying, nowPlayingIds, upcomingIds),
                mapMovies(upcoming, nowPlayingIds, upcomingIds),
                mapMovies(topRated, nowPlayingIds, upcomingIds),
                genres("/genre/movie/list")
        );
    }

    public Tmdb.MediaPageResponse getTvPage() {
        List<Tmdb.TmdbTvShow> popular = fetch("/tv/popular", TV_SHOWS);
        List<Tmdb.TmdbTvShow> trending = fetch("/trending/tv/week", TV_SHOWS);
        List<Tmdb.TmdbTvShow> onTheAir = fetch("/tv/on_the_air", TV_SHOWS);
        List<Tmdb.TmdbTvShow> airingToday = fetch("/tv/airing_today", TV_SHOWS);
        List<Tmdb.TmdbTvShow> topRated = fetch("/tv/top_rated", TV_SHOWS);

        Set<Integer> onTheAirIds = tvShowIds(onTheAir);
        Set<Integer> airingTodayIds = tvShowIds(airingToday);

        return new Tmdb.MediaPageResponse(
                popular.stream().findFirst().map(show -> mapTvShow(show, getTvStatus(show.id(), onTheAirIds, airingTodayIds))).orElse(null),
                mapTvShows(trending, onTheAirIds, airingTodayIds),
                mapTvShows(onTheAir, onTheAirIds, airingTodayIds),
                mapTvShows(airingToday, onTheAirIds, airingTodayIds),
                mapTvShows(topRated, onTheAirIds, airingTodayIds),
                genres("/genre/tv/list")
        );
    }

    private <T> List<T> fetch(String endpoint, ParameterizedTypeReference<Tmdb.TmdbPageResponse<T>> type) {
        Tmdb.TmdbPageResponse<T> response = client.get()
                .uri(uri -> uri.path(endpoint)
                        .queryParam("language", LANGUAGE)
                        .queryParam("page", 1)
                        .build())
                .retrieve()
                .body(type);
        return response == null || response.results() == null ? List.of() : response.results().stream().limit(LIMIT).toList();
    }

    private List<Tmdb.TmdbGenre> genres(String endpoint) {
        Tmdb.TmdbGenresResponse response = client.get()
                .uri(uri -> uri.path(endpoint)
                        .queryParam("language", LANGUAGE)
                        .build())
                .retrieve()
                .body(Tmdb.TmdbGenresResponse.class);
        return response == null || response.genres() == null ? List.of() : response.genres();
    }

    private Set<Integer> movieIds(@NonNull List<Tmdb.TmdbMovie> movies) {
        return movies.stream().map(Tmdb.TmdbMovie::id).collect(Collectors.toSet());
    }

    private Set<Integer> tvShowIds(@NonNull List<Tmdb.TmdbTvShow> shows) {
        return shows.stream().map(Tmdb.TmdbTvShow::id).collect(Collectors.toSet());
    }

    private Tmdb.@Nullable AvailabilityStatus getMovieStatus(int id, @NonNull Set<Integer> nowPlayingIds, Set<Integer> upcomingIds) {
        if (nowPlayingIds.contains(id)) return Tmdb.AvailabilityStatus.IN_CINEMAS;
        if (upcomingIds.contains(id)) return Tmdb.AvailabilityStatus.COMING_SOON;
        return null;
    }

    private Tmdb.@Nullable AvailabilityStatus getTvStatus(int id, Set<Integer> onTheAirIds, @NonNull Set<Integer> airingTodayIds) {
        if (airingTodayIds.contains(id)) return Tmdb.AvailabilityStatus.AIRING_TODAY;
        if (onTheAirIds.contains(id)) return Tmdb.AvailabilityStatus.AIRING_SOON;
        return null;
    }

    private List<Tmdb.MediaItemResponse> mapMovies(@NonNull List<Tmdb.TmdbMovie> movies, Set<Integer> nowPlayingIds, Set<Integer> upcomingIds) {
        return movies.stream().map(movie -> mapMovie(movie, getMovieStatus(movie.id(), nowPlayingIds, upcomingIds))).toList();
    }

    private List<Tmdb.MediaItemResponse> mapTvShows(@NonNull List<Tmdb.TmdbTvShow> shows, Set<Integer> onTheAirIds, Set<Integer> airingTodayIds) {
        return shows.stream().map(show -> mapTvShow(show, getTvStatus(show.id(), onTheAirIds, airingTodayIds))).toList();
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaItemResponse mapMovie(Tmdb.@NonNull TmdbMovie movie, Tmdb.AvailabilityStatus status) {
        return new Tmdb.MediaItemResponse(
                movie.id(), movie.title(), movie.originalTitle(), movie.originalLanguage(), movie.posterPath(),
                movie.backdropPath(), movie.overview(), movie.releaseDate(), movie.voteAverage(), movie.voteCount(),
                movie.popularity(), movie.adult(), movie.video(), status, movie.genreIds()
        );
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaItemResponse mapTvShow(Tmdb.@NonNull TmdbTvShow show, Tmdb.AvailabilityStatus status) {
        return new Tmdb.MediaItemResponse(
                show.id(), show.name(), show.originalName(), show.originalLanguage(), show.posterPath(),
                show.backdropPath(), show.overview(), show.firstAirDate(), show.voteAverage(), show.voteCount(),
                show.popularity(), null, null, status, show.genreIds()
        );
    }
}
