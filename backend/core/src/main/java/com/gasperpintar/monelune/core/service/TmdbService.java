package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.entity.Media;
import com.gasperpintar.monelune.core.model.Tmdb;
import com.gasperpintar.monelune.core.model.UserMedia;
import org.jetbrains.annotations.Contract;
import org.jetbrains.annotations.Unmodifiable;
import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriBuilder;

import java.net.URI;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

@Service
public class TmdbService {

    private static final String LANGUAGE = "en-US";
    private static final int LIMIT = 5;
    private static final int MAX_PAGE = 500;
    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbMovie>> MOVIES = new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow>> TV_SHOWS = new ParameterizedTypeReference<>() {};
    private static final Set<String> ALLOWED_SORTS = Set.of(
            "popularity.desc", "popularity.asc", "vote_average.desc", "vote_average.asc",
            "release_date.desc", "release_date.asc", "title.asc"
    );

    private final RestClient client;
    private final MediaService mediaService;

    public TmdbService(RestClient client, MediaService mediaService) {
        this.client = client;
        this.mediaService = mediaService;
    }

    public Tmdb.DiscoverPageResponse getLibrary(UUID ownerId, String filter, String mediaType, Integer page) {
        int requestedPage = page == null ? 1 : page;
        if (requestedPage < 1 || requestedPage > MAX_PAGE) throw badRequest("Page must be between 1 and 500.");

        Page<Media> mediaPage = mediaService.getLibraryPage(ownerId, filter, mediaType, requestedPage);

        List<CompletableFuture<Tmdb.DiscoverMediaItemResponse>> futures = mediaPage.getContent().stream().map(media -> CompletableFuture.supplyAsync(() -> fetchLibraryItem(media))).toList();
        List<Tmdb.DiscoverMediaItemResponse> results = futures.stream().map(CompletableFuture::join).toList();
        return new Tmdb.DiscoverPageResponse(requestedPage, mediaPage.getTotalPages(), Math.toIntExact(mediaPage.getTotalElements()), results);
    }

    public Tmdb.HomePageResponse getHomePage(UUID ownerId) {
        CompletableFuture<List<Tmdb.TmdbMovie>> trendingMoviesFuture = fetchAsync("/trending/movie/week", MOVIES);
        CompletableFuture<List<Tmdb.TmdbTvShow>> trendingTvShowsFuture = fetchAsync("/trending/tv/week", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbMovie>> nowPlayingMoviesFuture = fetchAsync("/movie/now_playing", MOVIES);
        CompletableFuture<List<Tmdb.TmdbMovie>> upcomingMoviesFuture = fetchAsync("/movie/upcoming", MOVIES);
        CompletableFuture<List<Tmdb.TmdbTvShow>> onTheAirFuture = fetchAsync("/tv/on_the_air", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbTvShow>> airingTodayFuture = fetchAsync("/tv/airing_today", TV_SHOWS);
        CompletableFuture.allOf(trendingMoviesFuture, trendingTvShowsFuture, nowPlayingMoviesFuture, upcomingMoviesFuture, onTheAirFuture, airingTodayFuture).join();

        List<Tmdb.TmdbMovie> trendingMovies = trendingMoviesFuture.join();
        List<Tmdb.TmdbTvShow> trendingTvShows = trendingTvShowsFuture.join();

        Set<Integer> nowPlayingMovieIds = movieIds(nowPlayingMoviesFuture.join());
        Set<Integer> upcomingMovieIds = movieIds(upcomingMoviesFuture.join());
        Set<Integer> onTheAirTvShowIds = tvShowIds(onTheAirFuture.join());
        Set<Integer> airingTodayTvShowIds = tvShowIds(airingTodayFuture.join());

        Tmdb.HomePageResponse response = new Tmdb.HomePageResponse(
                mapMovies(trendingMovies, nowPlayingMovieIds, upcomingMovieIds),
                mapTvShows(trendingTvShows, onTheAirTvShowIds, airingTodayTvShowIds)
        );
        return attachUserStates(response, ownerId);
    }

    public Tmdb.MediaPageResponse getMoviePage(UUID ownerId) {
        CompletableFuture<List<Tmdb.TmdbMovie>> popularFuture = fetchAsync("/movie/popular", MOVIES);
        CompletableFuture<List<Tmdb.TmdbMovie>> trendingFuture = fetchAsync("/trending/movie/week", MOVIES);
        CompletableFuture<List<Tmdb.TmdbMovie>> nowPlayingFuture = fetchAsync("/movie/now_playing", MOVIES);
        CompletableFuture<List<Tmdb.TmdbMovie>> upcomingFuture = fetchAsync("/movie/upcoming", MOVIES);
        CompletableFuture<List<Tmdb.TmdbMovie>> topRatedFuture = fetchAsync("/movie/top_rated", MOVIES);
        CompletableFuture<List<Tmdb.TmdbGenre>> genresFuture = CompletableFuture.supplyAsync(() -> genres("/genre/movie/list"));
        CompletableFuture.allOf(popularFuture, trendingFuture, nowPlayingFuture, upcomingFuture, topRatedFuture, genresFuture).join();

        List<Tmdb.TmdbMovie> popular = popularFuture.join();
        List<Tmdb.TmdbMovie> trending = trendingFuture.join();
        List<Tmdb.TmdbMovie> nowPlaying = nowPlayingFuture.join();
        List<Tmdb.TmdbMovie> upcoming = upcomingFuture.join();
        List<Tmdb.TmdbMovie> topRated = topRatedFuture.join();

        Set<Integer> nowPlayingIds = movieIds(nowPlaying);
        Set<Integer> upcomingIds = movieIds(upcoming);

        Tmdb.MediaPageResponse response = new Tmdb.MediaPageResponse(
                popular.stream().findFirst().map(movie -> mapMovie(movie, getMovieStatus(movie.id(), nowPlayingIds, upcomingIds))).orElse(null),
                mapMovies(trending, nowPlayingIds, upcomingIds),
                mapMovies(nowPlaying, nowPlayingIds, upcomingIds),
                mapMovies(upcoming, nowPlayingIds, upcomingIds),
                mapMovies(topRated, nowPlayingIds, upcomingIds),
                genresFuture.join()
        );
        return attachUserStates(response, ownerId, UserMedia.Type.MOVIE);
    }

    public Tmdb.MediaPageResponse getTvPage(UUID ownerId) {
        CompletableFuture<List<Tmdb.TmdbTvShow>> popularFuture = fetchAsync("/tv/popular", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbTvShow>> trendingFuture = fetchAsync("/trending/tv/week", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbTvShow>> onTheAirFuture = fetchAsync("/tv/on_the_air", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbTvShow>> airingTodayFuture = fetchAsync("/tv/airing_today", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbTvShow>> topRatedFuture = fetchAsync("/tv/top_rated", TV_SHOWS);
        CompletableFuture<List<Tmdb.TmdbGenre>> genresFuture = CompletableFuture.supplyAsync(() -> genres("/genre/tv/list"));
        CompletableFuture.allOf(popularFuture, trendingFuture, onTheAirFuture, airingTodayFuture, topRatedFuture, genresFuture).join();

        List<Tmdb.TmdbTvShow> popular = popularFuture.join();
        List<Tmdb.TmdbTvShow> trending = trendingFuture.join();
        List<Tmdb.TmdbTvShow> onTheAir = onTheAirFuture.join();
        List<Tmdb.TmdbTvShow> airingToday = airingTodayFuture.join();
        List<Tmdb.TmdbTvShow> topRated = topRatedFuture.join();

        Set<Integer> onTheAirIds = tvShowIds(onTheAir);
        Set<Integer> airingTodayIds = tvShowIds(airingToday);

        Tmdb.MediaPageResponse response = new Tmdb.MediaPageResponse(
                popular.stream().findFirst().map(show -> mapTvShow(show, getTvStatus(show.id(), onTheAirIds, airingTodayIds))).orElse(null),
                mapTvShows(trending, onTheAirIds, airingTodayIds),
                mapTvShows(onTheAir, onTheAirIds, airingTodayIds),
                mapTvShows(airingToday, onTheAirIds, airingTodayIds),
                mapTvShows(topRated, onTheAirIds, airingTodayIds),
                genresFuture.join()
        );
        return attachUserStates(response, ownerId, UserMedia.Type.TV);
    }

    public Tmdb.DiscoverPageResponse discover(UUID ownerId, String type, String query, Integer genreId, Integer year, Double minRating, String sortBy, Integer page) {
        Tmdb.MediaType mediaType;

        if (type == null || type.isBlank()) mediaType = Tmdb.MediaType.ALL;
        else {
            try {
                mediaType = Tmdb.MediaType.valueOf(type.trim().toUpperCase());
            } catch (IllegalArgumentException exception) {
                throw badRequest("Type must be ALL, MOVIE or TV");
            }
        }

        int requestedPage = page == null ? 1 : page;
        String requestedSort = sortBy == null || sortBy.isBlank() ? "popularity.desc" : sortBy.trim();
        String normalizedQuery = query == null ? "" : query.trim();

        validateDiscover(requestedPage, year, minRating, requestedSort);
        Tmdb.DiscoverPageResponse response;

        if (!normalizedQuery.isBlank()) response = searchMedia(mediaType, normalizedQuery, genreId, year, minRating, requestedPage);
        else response = discoverMedia(mediaType, genreId, year, minRating, requestedSort, requestedPage);
        return attachUserStates(response, ownerId);
    }

    public Tmdb.MediaDetailsResponse getMovieDetails(UUID ownerId, int id) {
        validateMediaId(id);
        try {
            Tmdb.TmdbMovieDetails movie = client.get().uri(uriBuilder -> uriBuilder
                            .path("/movie/{id}")
                            .queryParam("language", LANGUAGE)
                            .queryParam("append_to_response", "credits,videos")
                            .build(id)
                    ).retrieve().body(Tmdb.TmdbMovieDetails.class);

            if (movie == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found.");
            return mapMovieDetails(ownerId, movie);
        } catch (HttpClientErrorException.NotFound exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found");
        }
    }

    public Tmdb.MediaDetailsResponse getTvDetails(UUID ownerId, int id) {
        validateMediaId(id);
        try {
            Tmdb.TmdbTvDetails show = client.get().uri(uriBuilder -> uriBuilder
                            .path("/tv/{id}")
                            .queryParam("language", LANGUAGE)
                            .queryParam("append_to_response", "credits,videos")
                            .build(id)
                    ).retrieve().body(Tmdb.TmdbTvDetails.class);
            if (show == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "TV show not found");
            return mapTvDetails(ownerId, show);
        } catch (HttpClientErrorException.NotFound exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "TV show not found");
        }
    }

    private void validateMediaId(int id) {
        if (id <= 0) throw badRequest("Media ID must be a positive number");
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaDetailsResponse mapMovieDetails(UUID ownerId, Tmdb.@NonNull TmdbMovieDetails movie) {
        Set<Integer> relatedIds = new HashSet<>();
        relatedIds.add(movie.id());

        Map<Long, UserMedia.MediaStateResponse> states = mediaService.getStates(ownerId, UserMedia.Type.MOVIE, relatedIds);
        return new Tmdb.MediaDetailsResponse(
                movie.id(), Tmdb.MediaType.MOVIE, movie.title(), movie.originalTitle(), movie.tagline(),
                movie.overview(), movie.posterPath(), movie.backdropPath(), movie.releaseDate(), null, movie.voteAverage(),
                movie.voteCount(), movie.popularity(), movie.runtime(), null, null, null,
                movie.status(), safeGenres(movie.genres()), safeCredits(movie.credits()), safeVideos(movie.videos()),
                states.getOrDefault((long) movie.id(), UserMedia.MediaStateResponse.empty())
        );
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaDetailsResponse mapTvDetails(UUID ownerId, Tmdb.@NonNull TmdbTvDetails show) {
        Set<Integer> relatedIds = new HashSet<>();
        relatedIds.add(show.id());
        Map<Long, UserMedia.MediaStateResponse> states = mediaService.getStates(ownerId, UserMedia.Type.TV, relatedIds);
        return new Tmdb.MediaDetailsResponse(
                show.id(), Tmdb.MediaType.TV, show.name(), show.originalName(), show.tagline(), show.overview(),
                show.posterPath(), show.backdropPath(), show.firstAirDate(), show.lastAirDate(), show.voteAverage(), show.voteCount(),
                show.popularity(), null, show.episodeRunTime(), show.numberOfSeasons(), show.numberOfEpisodes(),
                show.status(), safeGenres(show.genres()), safeCredits(show.credits()), safeVideos(show.videos()),
                states.getOrDefault((long) show.id(), UserMedia.MediaStateResponse.empty())
        );
    }

    @Contract(value = "!null -> param1", pure = true)
    private @NonNull List<Tmdb.TmdbGenre> safeGenres(List<Tmdb.TmdbGenre> genres) {
        return genres == null ? List.of() : genres;
    }

    @Contract("_ -> new")
    private Tmdb.@NonNull TmdbCredits safeCredits(Tmdb.TmdbCredits credits) {
        if (credits == null) return new Tmdb.TmdbCredits(List.of(), List.of());
        return new Tmdb.TmdbCredits(credits.cast() == null ? List.of() : credits.cast(), credits.crew() == null ? List.of() : credits.crew());
    }

    private List<Tmdb.TmdbVideo> safeVideos(Tmdb.TmdbVideosResponse videos) {
        if (videos == null || videos.results() == null) return List.of();
        return videos.results().stream().filter(video -> video != null && video.key() != null && !video.key().isBlank()).toList();
    }

    private Tmdb.@NonNull DiscoverMediaItemResponse fetchLibraryItem(@NonNull Media media) {
        if (media.getMediaType() == UserMedia.Type.MOVIE) {
            Tmdb.TmdbMovie movie = client.get().uri(uriBuilder -> uriBuilder
                            .path("/movie/{id}")
                            .queryParam("language", LANGUAGE)
                            .build(media.getTmdbId())).retrieve().body(Tmdb.TmdbMovie.class);
            if (movie == null) throw new IllegalStateException("TMDB returned an empty movie response.");
            return withLibraryUserState(mapDiscoverMovie(movie), media);
        }

        Tmdb.TmdbTvShow show = client.get().uri(uriBuilder -> uriBuilder
                        .path("/tv/{id}")
                        .queryParam("language", LANGUAGE)
                        .build(media.getTmdbId())
                ).retrieve().body(Tmdb.TmdbTvShow.class);
        if (show == null) throw new IllegalStateException("TMDB returned an empty TV show response.");
        return withLibraryUserState(mapDiscoverTvShow(show), media);
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull DiscoverMediaItemResponse withLibraryUserState(Tmdb.@NonNull DiscoverMediaItemResponse item, Media media) {
        return new Tmdb.DiscoverMediaItemResponse(
                item.id(), item.title(), item.originalTitle(), item.originalLanguage(), item.posterPath(),
                item.backdropPath(), item.overview(), item.releaseDate(), item.voteAverage(), item.voteCount(),
                item.popularity(), item.adult(), item.video(), item.genreIds(), item.mediaType(),
                UserMedia.MediaStateResponse.from(media)
        );
    }

    private void validateDiscover(int page, Integer year, Double minRating, String sortBy) {
        if (page < 1 || page > MAX_PAGE) throw badRequest("Page must be between 1 and 500");
        if (year != null && (year < 1870 || year > 2100)) throw badRequest("Year must be between 1870 and 2100");
        if (minRating != null && (minRating < 0 || minRating > 10)) throw badRequest("Minimum rating must be between 0 and 10");
        if (!ALLOWED_SORTS.contains(sortBy)) throw badRequest("Unsupported sort option");
    }

    private Tmdb.@NonNull DiscoverPageResponse discoverMedia(Tmdb.MediaType mediaType, Integer genreId, Integer year, Double minRating, String sortBy, int page) {
        if (mediaType == Tmdb.MediaType.ALL) {
            if (genreId != null) throw badRequest("Genre filtering is not supported for type ALL. " + "Select MOVIE or TV.");
            return discoverAllMedia(year, minRating, sortBy, page);
        }

        if (mediaType == Tmdb.MediaType.MOVIE) {
            Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> response = fetchDiscover("/discover/movie", movieParams(year, minRating, sortBy, page, genreId), MOVIES);
            List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverMovie).toList();
            return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
        }

        Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> response = fetchDiscover("/discover/tv", tvParams(year, minRating, sortBy, page, genreId), TV_SHOWS);
        List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverTvShow).toList();
        return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
    }

    private Tmdb.@NonNull DiscoverPageResponse discoverAllMedia(Integer year, Double minRating, String sortBy, int page) {
        CompletableFuture<Tmdb.TmdbPageResponse<Tmdb.TmdbMovie>> moviesFuture = CompletableFuture.supplyAsync(() -> fetchDiscover("/discover/movie", movieParams(year, minRating, sortBy, page), MOVIES));
        CompletableFuture<Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow>> tvFuture = CompletableFuture.supplyAsync(() -> fetchDiscover("/discover/tv", tvParams(year, minRating, sortBy, page), TV_SHOWS));
        CompletableFuture.allOf(moviesFuture, tvFuture).join();

        Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> movieResponse = moviesFuture.join();
        Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> tvResponse = tvFuture.join();

        List<Tmdb.DiscoverMediaItemResponse> results = new ArrayList<>();

        addMovies(movieResponse, results);
        addTvShows(tvResponse, results);

        int totalResults = safeInt(movieResponse.totalResults()) + safeInt(tvResponse.totalResults());
        int movieTotalPages = Math.min(safeInt(movieResponse.totalPages()), MAX_PAGE);
        int tvTotalPages = Math.min(safeInt(tvResponse.totalPages()), MAX_PAGE);
        int totalPages = Math.max(movieTotalPages, tvTotalPages);
        return new Tmdb.DiscoverPageResponse(page, totalPages, totalResults, List.copyOf(results));
    }

    private Tmdb.@NonNull DiscoverPageResponse searchMedia(Tmdb.MediaType mediaType, String query, Integer genreId, Integer year, Double minRating, int page) {
        if (genreId != null || minRating != null) {
            throw badRequest("Genre and minimum rating filters cannot be combined " + "with text search");
        }
        if (mediaType == Tmdb.MediaType.ALL) return searchAllMedia(query, year, page);

        Map<String, Object> params = new HashMap<>();
        params.put("query", query);
        params.put("page", page);
        params.put("include_adult", false);

        if (mediaType == Tmdb.MediaType.MOVIE) {
            if (year != null) params.put("year", year);
            Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> response = fetchDiscover("/search/movie", params, MOVIES);
            List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverMovie).toList();
            return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
        }

        if (year != null) params.put("first_air_date_year", year);
        Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> response = fetchDiscover("/search/tv", params, TV_SHOWS);
        List<Tmdb.DiscoverMediaItemResponse> results = response.results() == null ? List.of() : response.results().stream().map(this::mapDiscoverTvShow).toList();
        return new Tmdb.DiscoverPageResponse(safeInt(response.page()), safeInt(response.totalPages()), safeInt(response.totalResults()), results);
    }

    private Tmdb.@NonNull DiscoverPageResponse searchAllMedia(String query, Integer year, int page) {
        Map<String, Object> movieParams = new HashMap<>();
        movieParams.put("query", query);
        movieParams.put("page", page);
        movieParams.put("include_adult", false);

        if (year != null) movieParams.put("year", year);
        Map<String, Object> tvParams = new HashMap<>();
        tvParams.put("query", query);
        tvParams.put("page", page);
        tvParams.put("include_adult", false);

        if (year != null) tvParams.put("first_air_date_year", year);
        CompletableFuture<Tmdb.TmdbPageResponse<Tmdb.TmdbMovie>> moviesFuture = CompletableFuture.supplyAsync(() -> fetchDiscover("/search/movie", movieParams, MOVIES));
        CompletableFuture<Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow>> tvFuture = CompletableFuture.supplyAsync(() -> fetchDiscover("/search/tv", tvParams, TV_SHOWS));
        CompletableFuture.allOf(moviesFuture, tvFuture).join();

        Tmdb.TmdbPageResponse<Tmdb.TmdbMovie> movieResponse = moviesFuture.join();
        Tmdb.TmdbPageResponse<Tmdb.TmdbTvShow> tvResponse = tvFuture.join();

        List<Tmdb.DiscoverMediaItemResponse> results = new ArrayList<>();

        addMovies(movieResponse, results);
        addTvShows(tvResponse, results);

        int totalResults = safeInt(movieResponse.totalResults()) + safeInt(tvResponse.totalResults());
        int totalPages = Math.clamp(safeInt(movieResponse.totalPages()), safeInt(tvResponse.totalPages()), MAX_PAGE);
        return new Tmdb.DiscoverPageResponse(page, totalPages, totalResults, List.copyOf(results));
    }

    private void addMovies(Tmdb.@NonNull TmdbPageResponse<Tmdb.TmdbMovie> response, List<Tmdb.DiscoverMediaItemResponse> results) {
        if (response.results() != null) response.results().stream().map(this::mapDiscoverMovie).forEach(results::add);
    }

    private void addTvShows(Tmdb.@NonNull TmdbPageResponse<Tmdb.TmdbTvShow> response, List<Tmdb.DiscoverMediaItemResponse> results) {
        if (response.results() != null) response.results().stream().map(this::mapDiscoverTvShow).forEach(results::add);
    }

    private Tmdb.HomePageResponse attachUserStates(Tmdb.HomePageResponse response, UUID ownerId) {
        if (ownerId == null) return response;

        Set<Integer> movieIds = response.trendingMovies().stream().map(Tmdb.MediaItemResponse::id).collect(Collectors.toSet());
        Set<Integer> tvIds = response.trendingTvShows().stream().map(Tmdb.MediaItemResponse::id).collect(Collectors.toSet());

        Map<Long, UserMedia.MediaStateResponse> movieStates = mediaService.getStates(ownerId, UserMedia.Type.MOVIE, movieIds);
        Map<Long, UserMedia.MediaStateResponse> tvStates = mediaService.getStates(ownerId, UserMedia.Type.TV, tvIds);
        return new Tmdb.HomePageResponse(
                response.trendingMovies().stream().map(item -> withUserState(item, movieStates)).toList(),
                response.trendingTvShows().stream().map(item -> withUserState(item, tvStates)).toList()
        );
    }

    private Tmdb.MediaPageResponse attachUserStates(Tmdb.MediaPageResponse response, UUID ownerId, UserMedia.Type mediaType) {
        if (ownerId == null) return response;
        Set<Integer> ids = new HashSet<>();

        if (response.featured() != null) ids.add(response.featured().id());
        response.trending().forEach(item -> ids.add(item.id()));
        response.current().forEach(item -> ids.add(item.id()));
        response.upcoming().forEach(item -> ids.add(item.id()));
        response.topRated().forEach(item -> ids.add(item.id()));

        Map<Long, UserMedia.MediaStateResponse> states = mediaService.getStates(ownerId, mediaType, ids);
        return new Tmdb.MediaPageResponse(response.featured() == null ? null : withUserState(response.featured(), states),
                response.trending().stream().map(item -> withUserState(item, states)).toList(),
                response.current().stream().map(item -> withUserState(item, states)).toList(),
                response.upcoming().stream().map(item -> withUserState(item, states)).toList(),
                response.topRated().stream().map(item -> withUserState(item, states)).toList(),
                response.genres()
        );
    }

    private Tmdb.DiscoverPageResponse attachUserStates(Tmdb.DiscoverPageResponse response, UUID ownerId) {
        if (ownerId == null || response.results().isEmpty()) return response;

        Set<Integer> movieIds = response.results().stream()
                .filter(item -> item.mediaType() == Tmdb.MediaType.MOVIE)
                .map(Tmdb.DiscoverMediaItemResponse::id)
                .collect(Collectors.toSet());

        Set<Integer> tvIds = response.results().stream()
                .filter(item -> item.mediaType() == Tmdb.MediaType.TV)
                .map(Tmdb.DiscoverMediaItemResponse::id)
                .collect(Collectors.toSet());

        Map<Long, UserMedia.MediaStateResponse> movieStates = mediaService.getStates(ownerId, UserMedia.Type.MOVIE, movieIds);
        Map<Long, UserMedia.MediaStateResponse> tvStates = mediaService.getStates(ownerId, UserMedia.Type.TV, tvIds);

        List<Tmdb.DiscoverMediaItemResponse> results = response.results().stream().map(item -> {
            Map<Long, UserMedia.MediaStateResponse> states = item.mediaType() == Tmdb.MediaType.MOVIE ? movieStates : tvStates;
            return withUserState(item, states);
        }).toList();
        return new Tmdb.DiscoverPageResponse(response.page(), response.totalPages(), response.totalResults(), results);
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaItemResponse withUserState(Tmdb.@NonNull MediaItemResponse item, @NonNull Map<Long, UserMedia.MediaStateResponse> states) {
        return new Tmdb.MediaItemResponse(
                item.id(), item.mediaType(), item.title(), item.originalTitle(), item.originalLanguage(),
                item.posterPath(), item.backdropPath(), item.overview(), item.releaseDate(), item.voteAverage(),
                item.voteCount(), item.popularity(), item.adult(), item.video(), item.availabilityStatus(),
                item.genreIds(), states.getOrDefault((long) item.id(), UserMedia.MediaStateResponse.empty())
        );
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull DiscoverMediaItemResponse withUserState(Tmdb.@NonNull DiscoverMediaItemResponse item, @NonNull Map<Long, UserMedia.MediaStateResponse> states) {
        return new Tmdb.DiscoverMediaItemResponse(
                item.id(), item.title(), item.originalTitle(), item.originalLanguage(), item.posterPath(),
                item.backdropPath(), item.overview(), item.releaseDate(), item.voteAverage(),
                item.voteCount(), item.popularity(), item.adult(), item.video(), item.genreIds(),
                item.mediaType(), states.getOrDefault((long) item.id(), UserMedia.MediaStateResponse.empty())
        );
    }

    @Contract("_, _ -> new")
    private <T> @NonNull CompletableFuture<List<T>> fetchAsync(String endpoint, ParameterizedTypeReference<Tmdb.TmdbPageResponse<T>> type) {
        return CompletableFuture.supplyAsync(() -> fetch(endpoint, type));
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

    private @NonNull URI buildUri(@NonNull UriBuilder uriBuilder, String endpoint, @NonNull Map<String, Object> params) {
        UriBuilder builder = uriBuilder.path(endpoint).queryParam("language", LANGUAGE);
        params.forEach(builder::queryParam);
        return builder.build();
    }

    private List<Tmdb.TmdbGenre> genres(String endpoint) {
        Tmdb.TmdbGenresResponse response = client.get().uri(uriBuilder -> uriBuilder
                        .path(endpoint)
                        .queryParam("language", LANGUAGE)
                        .build()).retrieve().body(Tmdb.TmdbGenresResponse.class);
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
                movie.popularity(), movie.adult(), movie.video(), movie.genreIds(), Tmdb.MediaType.MOVIE, null
        );
    }

    @Contract("_ -> new")
    private Tmdb.@NonNull DiscoverMediaItemResponse mapDiscoverTvShow(Tmdb.@NonNull TmdbTvShow show) {
        return new Tmdb.DiscoverMediaItemResponse(
                show.id(), show.name(), show.originalName(), show.originalLanguage(),
                show.posterPath(), show.backdropPath(), show.overview(), show.firstAirDate(),
                show.voteAverage(), show.voteCount(), show.popularity(), null, null,
                show.genreIds(), Tmdb.MediaType.TV, null
        );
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
                movie.id(), Tmdb.MediaType.MOVIE, movie.title(), movie.originalTitle(), movie.originalLanguage(),
                movie.posterPath(), movie.backdropPath(), movie.overview(), movie.releaseDate(), movie.voteAverage(),
                movie.voteCount(), movie.popularity(), movie.adult(), movie.video(), status, movie.genreIds(), null
        );
    }

    @Contract("_, _ -> new")
    private Tmdb.@NonNull MediaItemResponse mapTvShow(Tmdb.@NonNull TmdbTvShow show, Tmdb.AvailabilityStatus status) {
        return new Tmdb.MediaItemResponse(
                show.id(), Tmdb.MediaType.TV, show.name(), show.originalName(), show.originalLanguage(),
                show.posterPath(), show.backdropPath(), show.overview(), show.firstAirDate(), show.voteAverage(),
                show.voteCount(), show.popularity(), null, null, status, show.genreIds(), null
        );
    }

    private int safeInt(Integer value) {
        return value == null ? 0 : value;
    }

    @Contract("_ -> new")
    private @NonNull ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
