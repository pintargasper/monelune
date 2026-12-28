package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.model.Tmdb;
import org.jetbrains.annotations.Contract;
import org.jspecify.annotations.NonNull;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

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
        return new Tmdb.HomePageResponse(movies("/trending/movie/week"), tvShows("/trending/tv/week"));
    }

    public Tmdb.MediaPageResponse getMoviePage() {
        List<Tmdb.TmdbMovie> popular = fetch("/movie/popular", MOVIES);
        return new Tmdb.MediaPageResponse(
                popular.stream().findFirst().map(this::mapMovie).orElse(null),
                movies("/trending/movie/week"),
                movies("/movie/now_playing"),
                movies("/movie/upcoming"),
                movies("/movie/top_rated"),
                genres("/genre/movie/list")
        );
    }

    public Tmdb.MediaPageResponse getTvPage() {
        List<Tmdb.TmdbTvShow> popular = fetch("/tv/popular", TV_SHOWS);
        return new Tmdb.MediaPageResponse(
                popular.stream().findFirst().map(this::mapTvShow).orElse(null),
                tvShows("/trending/tv/week"),
                tvShows("/tv/on_the_air"),
                tvShows("/tv/airing_today"),
                tvShows("/tv/top_rated"),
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

    private @NonNull List<Tmdb.MediaItemResponse> movies(String endpoint) {
        return fetch(endpoint, MOVIES).stream().map(this::mapMovie).toList();
    }

    private @NonNull List<Tmdb.MediaItemResponse> tvShows(String endpoint) {
        return fetch(endpoint, TV_SHOWS).stream().map(this::mapTvShow).toList();
    }

    @Contract("_ -> new")
    private Tmdb.@NonNull MediaItemResponse mapMovie(Tmdb.@NonNull TmdbMovie movie) {
        return new Tmdb.MediaItemResponse(
                movie.id(), movie.title(), movie.originalTitle(), movie.originalLanguage(),
                movie.posterPath(), movie.backdropPath(), movie.overview(), movie.releaseDate(), movie.voteAverage(),
                movie.voteCount(), movie.popularity(), movie.adult(), movie.video(), movie.genreIds()
        );
    }

    @Contract("_ -> new")
    private Tmdb.@NonNull MediaItemResponse mapTvShow(Tmdb.@NonNull TmdbTvShow show) {
        return new Tmdb.MediaItemResponse(
                show.id(), show.name(), show.originalName(), show.originalLanguage(),
                show.posterPath(), show.backdropPath(), show.overview(), show.firstAirDate(), show.voteAverage(),
                show.voteCount(), show.popularity(), null, null, show.genreIds()
        );
    }
}
