package com.gasperpintar.monelune.core.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.annotation.JsonNaming;

import java.util.List;

public class Tmdb {

    public enum AvailabilityStatus {
        IN_CINEMAS,
        COMING_SOON,
        AIRING_TODAY,
        AIRING_SOON
    }

    public enum MediaType {
        MOVIE,
        TV,
        ALL
    }

    public record HomePageResponse(
            List<MediaItemResponse> trendingMovies,
            List<MediaItemResponse> trendingTvShows
    ) {}

    public record MediaPageResponse(
            MediaItemResponse featured,
            List<MediaItemResponse> trending,
            List<MediaItemResponse> current,
            List<MediaItemResponse> upcoming,
            List<MediaItemResponse> topRated,
            List<TmdbGenre> genres
    ) {}

    public record DiscoverPageResponse(
            int page,
            int totalPages,
            int totalResults,
            List<DiscoverMediaItemResponse> results
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record DiscoverMediaItemResponse(
            int id,
            String title,
            String originalTitle,
            String originalLanguage,
            String posterPath,
            String backdropPath,
            String overview,
            String releaseDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            Boolean adult,
            Boolean video,
            List<Integer> genreIds,
            MediaType mediaType
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record MediaItemResponse(
            int id,
            String title,
            String originalTitle,
            String originalLanguage,
            String posterPath,
            String backdropPath,
            String overview,
            String releaseDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            Boolean adult,
            Boolean video,
            AvailabilityStatus availabilityStatus,
            List<Integer> genreIds
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbPageResponse<T>(
            Integer page,
            List<T> results,
            Integer totalPages,
            Integer totalResults
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbGenresResponse(
            List<TmdbGenre> genres
    ) {}

    public record TmdbGenre(
            int id,
            String name
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbMovie(
            int id,
            String title,
            String originalTitle,
            String originalLanguage,
            String posterPath,
            String backdropPath,
            String overview,
            String releaseDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            Boolean adult,
            Boolean video,
            List<Integer> genreIds
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbTvShow(
            int id,
            String name,
            String originalName,
            String originalLanguage,
            String posterPath,
            String backdropPath,
            String overview,
            String firstAirDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            List<Integer> genreIds,
            List<String> originCountry
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbMultiSearchItem(
            int id,
            String mediaType,
            String title,
            String name,
            String originalTitle,
            String originalName,
            String originalLanguage,
            String posterPath,
            String backdropPath,
            String overview,
            String releaseDate,
            String firstAirDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            Boolean adult,
            Boolean video,
            List<Integer> genreIds
    ) {}
}
