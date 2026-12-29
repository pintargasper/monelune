package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.model.Tmdb;
import org.jetbrains.annotations.Contract;
import org.jetbrains.annotations.Unmodifiable;
import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.web.util.UriBuilder;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TmdbService {

    private static final String LANGUAGE = "en-US";
    private static final int LIMIT = 5;
    private static final int MAX_PAGE = 500;

    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbMovie>> MOVIES = new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow>> TV_SHOWS = new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbMultiSearchItem>> MULTI_SEARCH = new ParameterizedTypeReference<>() {};

    private static final Set<String> ALLOWED_SORTS = Set.of(
            "popularity.desc", "popularity.asc", "vote_average.desc", "vote_average.asc",
            "release_date.desc", "release_date.asc", "title.asc"
    );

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
        return new Tmdb.HomePageResponse(
                mapMovies(trendingMovies, nowPlayingMovieIds, upcomingMovieIds),
                mapTvShows(trendingTvShows, onTheAirTvShowIds, airingTodayTvShowIds)
        );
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

    public Tmdb.DiscoverPageResponse discover(String type, String query, Integer genreId, Integer year, Double minRating, String sortBy, Integer page) {
        Tmdb.MediaType mediaType = parseMediaType(type);

        int requestedPage = page == null ? 1 : page;
        String requestedSort = sortBy == null || sortBy.isBlank() ? "popularity.desc" : sortBy;

        if (requestedPage < 1 || requestedPage > MAX_PAGE) throw badRequest("Page must be between 1 and 500");
        if (year != null && (year < 1870 || year > 2100)) throw badRequest("Year must be between 1870 and 2100");
        if (minRating != null && (minRating < 0 || minRating > 10)) throw badRequest("Minimum rating must be between 0 and 10");
        if (!ALLOWED_SORTS.contains(requestedSort)) throw badRequest("Unsupported sort option");

        String normalizedQuery = query == null ? "" : query.trim();
        if (!normalizedQuery.isBlank()) return searchMedia(mediaType, normalizedQuery, genreId, year, minRating, requestedPage);
        return discoverMedia(mediaType, genreId, year, minRating, requestedSort, requestedPage);
    }

    @Contract("_, _, _, _, _, _ -> new")
    private Tmdb.@NonNull DiscoverPageResponse discoverMedia(Tmdb.MediaType mediaType, Integer genreId, Integer year, Double minRating, String sortBy, int page) {
        if (mediaType == Tmdb.MediaType.ALL) {
            if (genreId != null) throw badRequest("Genre filtering is not supported for type ALL. " + "Select MOVIE or TV.");

            Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> moviePage = fetchDiscover("/discover/movie", movieParams(year, minRating, sortBy, page), MOVIES);
            Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> tvPage = fetchDiscover("/discover/tv", tvParams(year, minRating, sortBy, page), TV_SHOWS);

            List<Tmdb.DiscoverMediaItemResponse> results = new ArrayList<>();

            if (moviePage.results() != null) moviePage.results().stream().map(this::mapDiscoverMovie).forEach(results::add);
            if (tvPage.results() != null) tvPage.results().stream().map(this::mapDiscoverTvShow).forEach(results::add);

            results.sort(discoverComparator(sortBy));
            int totalPages = Math.max(safeInt(moviePage.totalPages()), safeInt(tvPage.totalPages()));
            int totalResults = safeInt(moviePage.totalResults()) + safeInt(tvPage.totalResults());
            return new Tmdb.DiscoverPageResponse(page, totalPages, totalResults, results);
        }

        if (mediaType == Tmdb.MediaType.MOVIE) {
            Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> response = fetchDiscover("/discover/movie", movieParams(year, minRating, sortBy, page, genreId), MOVIES);
            List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverMovie).toList();
            return new Tmdb.DiscoverPageResponse(page, safeInt(response.totalPages()), safeInt(response.totalResults()), results);
        }

        Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> response = fetchDiscover("/discover/tv", tvParams(year, minRating, sortBy, page, genreId), TV_SHOWS);
        List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverTvShow).toList();
        return new Tmdb.DiscoverPageResponse(page, safeInt(response.totalPages()), safeInt(response.totalResults()), results);
    }

    @Contract("_, _, !null, _, _, _ -> fail; _, _, null, _, !null, _ -> fail")
    private Tmdb.@NonNull DiscoverPageResponse searchMedia(Tmdb.MediaType mediaType, String query, Integer genreId, Integer year, Double minRating, int page) {
        if (genreId != null || minRating != null) throw badRequest("Genre and minimum rating filters cannot be combined " + "with text search.");
        if (mediaType == Tmdb.MediaType.ALL && year != null) throw badRequest("Year filtering is not supported for multi-search. " + "Select MOVIE or TV to search by year.");

        Map<String, Object> params = new HashMap<>();
        params.put("query", query);
        params.put("page", page);
        params.put("include_adult", false);

        if (year != null) {
            if (mediaType == Tmdb.MediaType.MOVIE) params.put("year", year);
            else if (mediaType == Tmdb.MediaType.TV) params.put("first_air_date_year", year);
        }

        if (mediaType == Tmdb.MediaType.MOVIE) {
            Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> response = fetchDiscover("/search/movie", params, MOVIES);
            List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverMovie).toList();
            return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
        }

        if (mediaType == Tmdb.MediaType.TV) {
            Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> response = fetchDiscover("/search/tv", params, TV_SHOWS);
            List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverTvShow).toList();
            return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
        }

        Tmdb.TmdbPageResponse<Tmdb.TmdbMultiSearchItem> response = fetchDiscover("/search/multi", params, MULTI_SEARCH);
        List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream()
                .filter(item -> "movie".equals(item.mediaType()) || "tv".equals(item.mediaType()))
                .map(item -> mapMultiSearchItem(item, "movie".equals(item.mediaType()) ? Tmdb.MediaType.MOVIE : Tmdb.MediaType.TV))
                .toList();

        return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
    }

    private <T> List<T> fetch(String endpoint, ParameterizedTypeReference<Tmdb.TmdbPageResponse<T>> type) {
        Tmdb.TmdbPageResponse<T> response = fetchDiscover(endpoint, Map.of("page", 1), type);
        if (response.results() == null) return List.of();
        return response.results().stream().limit(LIMIT).toList();
    }

    private <T> Tmdb.@NonNull TmdbPageResponse<T> fetchDiscover(String endpoint, Map<String, Object> params, ParameterizedTypeReference<Tmdb.TmdbPageResponse<T>> type) {
        Tmdb.TmdbPageResponse<T> response = client.get().uri(uriBuilder -> buildUri(uriBuilder, endpoint, params)).retrieve().body(type);
        if (response == null) throw new IllegalStateException("TMDB returned an empty response for " + endpoint);
        return response;
    }

    private java.net.@NonNull URI buildUri(@NonNull UriBuilder uriBuilder, String endpoint, @NonNull Map<String, Object> params) {
        UriBuilder builder = uriBuilder.path(endpoint).queryParam("language", LANGUAGE);
        params.forEach(builder::queryParam);
        return builder.build();
    }

    private List<Tmdb.TmdbGenre> genres(String endpoint) {
        Tmdb.TmdbGenresResponse response = client.get().uri(uriBuilder -> uriBuilder.path(endpoint)
                        .queryParam("language", LANGUAGE).build()).retrieve()
                .body(Tmdb.TmdbGenresResponse.class);
        return response == null || response.genres() == null ? List.of() : response.genres();
    }

    private @NonNull Map<String, Object> movieParams(Integer year, Double minRating, String sortBy, int page) {
        return movieParams(year, minRating, sortBy, page, null);
    }

    private @NonNull Map<String, Object> movieParams(Integer year, Double minRating, String sortBy, int page, Integer genreId) {
        Map<String, Object> params = new HashMap<>();
        params.put("page", page);
        params.put("sort_by", movieSort(sortBy));
        params.put("include_adult", false);
        params.put("include_video", false);

        if (year != null) params.put("primary_release_year", year);
        if (minRating != null) params.put("vote_average.gte", minRating);
        if (genreId != null) params.put("with_genres", genreId);
        return params;
    }

    private @NonNull Map<String, Object> tvParams(Integer year, Double minRating, String sortBy, int page) {
        return tvParams(year, minRating, sortBy, page, null);
    }

    private @NonNull Map<String, Object> tvParams(Integer year, Double minRating, String sortBy, int page, Integer genreId) {
        Map<String, Object> params = new HashMap<>();
        params.put("page", page);
        params.put("sort_by", tvSort(sortBy));
        params.put("include_adult", false);

        if (year != null) params.put("first_air_date_year", year);
        if (minRating != null) params.put("vote_average.gte", minRating);
        if (genreId != null) params.put("with_genres", genreId);
        return params;
    }

    @Contract(pure = true)
    private String movieSort(@NonNull String sortBy) {
        return switch (sortBy) {
            case "release_date.desc" -> "primary_release_date.desc";
            case "release_date.asc" -> "primary_release_date.asc";
            default -> sortBy;
        };
    }

    @Contract(pure = true)
    private String tvSort(@NonNull String sortBy) {
        return switch (sortBy) {
            case "release_date.desc" -> "first_air_date.desc";
            case "release_date.asc" -> "first_air_date.asc";
            case "title.asc" -> "name.asc";
            default -> sortBy;
        };
    }

    @Contract("_ -> new")
    private Tmdb.@NonNull DiscoverMediaItemResponse mapDiscoverMovie(Tmdb.@NonNull TmdbMovie movie) {
        return new Tmdb.DiscoverMediaItemResponse(
                movie.id(), movie.title(), movie.originalTitle(), movie.originalLanguage(), movie.posterPath(),
                movie.backdropPath(), movie.overview(), movie.releaseDate(), movie.voteAverage(), movie.voteCount(),
                movie.popularity(), movie.adult(), movie.video(), movie.genreIds(), Tmdb.MediaType.MOVIE
        );
    }

    @Contract("_ -> new")
    private Tmdb.@NonNull DiscoverMediaItemResponse mapDiscoverTvShow(Tmdb.@NonNull TmdbTvShow show) {
        return new Tmdb.DiscoverMediaItemResponse(
                show.id(), show.name(), show.originalName(), show.originalLanguage(), show.posterPath(),
                show.backdropPath(), show.overview(), show.firstAirDate(), show.voteAverage(), show.voteCount(),
                show.popularity(), null, null, show.genreIds(), Tmdb.MediaType.TV
        );
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull DiscoverMediaItemResponse mapMultiSearchItem(Tmdb.@NonNull TmdbMultiSearchItem item, Tmdb.MediaType mediaType) {
        boolean movie = mediaType == Tmdb.MediaType.MOVIE;
        return new Tmdb.DiscoverMediaItemResponse(
                item.id(), movie ? item.title() : item.name(), movie ? item.originalTitle() : item.originalName(),
                item.originalLanguage(), item.posterPath(), item.backdropPath(), item.overview(),
                movie ? item.releaseDate() : item.firstAirDate(), item.voteAverage(), item.voteCount(),
                item.popularity(), item.adult(), item.video(), item.genreIds(), mediaType
        );
    }

    private @NonNull Comparator<Tmdb.DiscoverMediaItemResponse> discoverComparator(@NonNull String sortBy) {
        return switch (sortBy) {
            case "popularity.asc" -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::popularity, Comparator.nullsLast(Comparator.naturalOrder()));
            case "vote_average.desc" -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::voteAverage, Comparator.nullsLast(Comparator.reverseOrder()));
            case "vote_average.asc" -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::voteAverage, Comparator.nullsLast(Comparator.naturalOrder()));
            case "release_date.desc" -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::releaseDate, Comparator.nullsLast(Comparator.reverseOrder()));
            case "release_date.asc" -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::releaseDate, Comparator.nullsLast(Comparator.naturalOrder()));
            case "title.asc" -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::title, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
            default -> Comparator.comparing(Tmdb.DiscoverMediaItemResponse::popularity, Comparator.nullsLast(Comparator.reverseOrder()));
        };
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

    @Unmodifiable
    private @NonNull List<Tmdb.MediaItemResponse> mapMovies(@NonNull List<Tmdb.TmdbMovie> movies, Set<Integer> nowPlayingIds, Set<Integer> upcomingIds) {
        return movies.stream().map(movie -> mapMovie(movie, getMovieStatus(movie.id(), nowPlayingIds, upcomingIds))).toList();
    }

    @Unmodifiable
    private @NonNull List<Tmdb.MediaItemResponse> mapTvShows(@NonNull List<Tmdb.TmdbTvShow> shows, Set<Integer> onTheAirIds, Set<Integer> airingTodayIds) {
        return shows.stream().map(show -> mapTvShow(show, getTvStatus(show.id(), onTheAirIds, airingTodayIds))).toList();
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaItemResponse mapMovie(Tmdb.@NonNull TmdbMovie movie, Tmdb.AvailabilityStatus status) {
        return new Tmdb.MediaItemResponse(
                movie.id(), movie.title(), movie.originalTitle(), movie.originalLanguage(), movie.posterPath(),
                movie.backdropPath(), movie.overview(), movie.releaseDate(), movie.voteAverage(),
                movie.voteCount(), movie.popularity(), movie.adult(), movie.video(), status, movie.genreIds()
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

    private Tmdb.MediaType parseMediaType(String type) {
        if (type == null || type.isBlank()) return Tmdb.MediaType.ALL;
        try {
            return Tmdb.MediaType.valueOf(type.trim().toUpperCase());
        } catch (IllegalArgumentException exception) {
            throw badRequest("Type must be ALL, MOVIE or TV.");
        }
    }

    private int safeInt(Integer value) {
        return value == null ? 0 : value;
    }

    @Contract("_ -> new")
    private @NonNull ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
