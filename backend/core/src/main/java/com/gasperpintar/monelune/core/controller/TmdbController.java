package com.gasperpintar.monelune.core.controller;

import com.gasperpintar.monelune.core.model.Tmdb;
import com.gasperpintar.monelune.core.service.TmdbService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/core/media")
public class TmdbController {

    private final TmdbService tmdbService;

    public TmdbController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/home")
    public Tmdb.HomePageResponse getHomePage() {
        return tmdbService.getHomePage();
    }

    @GetMapping("/movie")
    public Tmdb.MediaPageResponse getMovies() {
        return tmdbService.getMoviePage();
    }

    @GetMapping("/tv")
    public Tmdb.MediaPageResponse getTvShows() {
        return tmdbService.getTvPage();
    }

    @GetMapping("/discover")
    public Tmdb.DiscoverPageResponse discover(
            @RequestParam(defaultValue = "ALL") String type,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Integer genreId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Double minRating,
            @RequestParam(defaultValue = "popularity.desc") String sortBy,
            @RequestParam(defaultValue = "1") Integer page
    ) {
        return tmdbService.discover(type, query, genreId, year, minRating, sortBy, page);
    }
}
