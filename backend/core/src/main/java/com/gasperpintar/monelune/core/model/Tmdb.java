package com.gasperpintar.monelune.core.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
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
    @JsonInclude(JsonInclude.Include.NON_NULL)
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
            MediaType mediaType,
            UserMedia.MediaStateResponse userState
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record MediaItemResponse(
            int id,
            MediaType mediaType,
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
            List<Integer> genreIds,
            UserMedia.MediaStateResponse userState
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

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record MediaDetailsResponse(
            int id,
            MediaType mediaType,
            String title,
            String originalTitle,
            String tagline,
            String overview,
            String posterPath,
            String backdropPath,
            String releaseDate,
            String lastAirDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            Integer runtime,
            List<Integer> episodeRunTime,
            Integer numberOfSeasons,
            Integer numberOfEpisodes,
            String status,
            List<TmdbGenre> genres,
            TmdbCredits credits,
            List<TmdbVideo> videos,
            UserMedia.MediaStateResponse userState
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbMovieDetails(
            int id,
            String title,
            String originalTitle,
            String tagline,
            String overview,
            String posterPath,
            String backdropPath,
            String releaseDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            Integer runtime,
            String status,
            List<TmdbGenre> genres,
            TmdbCredits credits,
            TmdbVideosResponse videos
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbTvDetails(
            int id,
            String name,
            String originalName,
            String tagline,
            String overview,
            String posterPath,
            String backdropPath,
            String firstAirDate,
            String lastAirDate,
            Double voteAverage,
            Integer voteCount,
            Double popularity,
            List<Integer> episodeRunTime,
            Integer numberOfSeasons,
            Integer numberOfEpisodes,
            String status,
            List<TmdbGenre> genres,
            TmdbCredits credits,
            TmdbVideosResponse videos,
            TmdbPageResponse<TmdbTvShow> recommendations,
            TmdbPageResponse<TmdbTvShow> similar
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbCredits(
            List<TmdbCastMember> cast,
            List<TmdbCrewMember> crew
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbCastMember(
            int id,
            String name,
            String character,
            String profilePath,
            Integer order
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbCrewMember(
            int id,
            String name,
            String job,
            String department,
            String profilePath
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbVideosResponse(
            List<TmdbVideo> results
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TmdbVideo(
            String id,
            String key,
            String name,
            String site,
            String type,
            Boolean official,
            String publishedAt
    ) {}
}
