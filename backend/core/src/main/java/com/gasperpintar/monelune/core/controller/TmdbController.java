package com.gasperpintar.monelune.core.controller;

import com.gasperpintar.monelune.core.model.Tmdb;
import com.gasperpintar.monelune.core.service.TmdbService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/core/media")
public class TmdbController {

    private final TmdbService tmdbService;

    public TmdbController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/home")
    public Tmdb.HomePageResponse getHomePage(@AuthenticationPrincipal Jwt jwt) {
        return tmdbService.getHomePage(getUserId(jwt));
    }

    @GetMapping("/movie")
    public Tmdb.MediaPageResponse getMovies(@AuthenticationPrincipal Jwt jwt) {
        return tmdbService.getMoviePage(getUserId(jwt));
    }

    @GetMapping("/tv")
    public Tmdb.MediaPageResponse getTvShows(@AuthenticationPrincipal Jwt jwt) {
        return tmdbService.getTvPage(getUserId(jwt));
    }

    @GetMapping("/discover")
    public Tmdb.DiscoverPageResponse discover(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "ALL") String type,
            @RequestParam(required = false) String query,            @RequestParam(required = false) Integer genreId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Double minRating,
            @RequestParam(defaultValue = "popularity.desc") String sortBy,
            @RequestParam(defaultValue = "1") Integer page
    ) {
        return tmdbService.discover(getUserId(jwt), type, query, genreId, year, minRating, sortBy, page);
    }

    @GetMapping("/movie/{id}")
    public Tmdb.MediaDetailsResponse getMovieDetails(@AuthenticationPrincipal Jwt jwt, @PathVariable int id) {
        return tmdbService.getMovieDetails(getUserId(jwt), id);
    }

    @GetMapping("/tv/{id}")
    public Tmdb.MediaDetailsResponse getTvDetails(@AuthenticationPrincipal Jwt jwt, @PathVariable int id) {
        return tmdbService.getTvDetails(getUserId(jwt), id);
    }

    private UUID getUserId(Jwt jwt) {
        return jwt == null ? null : UUID.fromString(Objects.requireNonNull(jwt.getSubject()));
    }
}
