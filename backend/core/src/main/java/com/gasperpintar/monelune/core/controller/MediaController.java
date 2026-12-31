package com.gasperpintar.monelune.core.controller;

import com.gasperpintar.monelune.core.model.Tmdb;
import com.gasperpintar.monelune.core.model.UserMedia;
import com.gasperpintar.monelune.core.service.MediaService;
import com.gasperpintar.monelune.core.service.TmdbService;
import jakarta.validation.Valid;
import org.jspecify.annotations.NonNull;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/core/library")
public class MediaController {

    private final MediaService mediaService;
    private final TmdbService tmdbService;

    public MediaController(MediaService mediaService, TmdbService tmdbService) {
        this.mediaService = mediaService;
        this.tmdbService = tmdbService;
    }

    @GetMapping
    public Tmdb.DiscoverPageResponse getLibrary(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "all") String filter,
            @RequestParam(defaultValue = "all") String mediaType,
            @RequestParam(defaultValue = "1") Integer page
    ) {
        return tmdbService.getLibrary(getUserId(jwt), filter, mediaType, page);
    }

    @GetMapping("/stats")
    public UserMedia.LibraryStatsResponse getLibraryStats(@AuthenticationPrincipal Jwt jwt, @RequestParam(defaultValue = "all") String mediaType) {
        return mediaService.getLibraryStats(getUserId(jwt), mediaType);
    }

    @PutMapping
    public ResponseEntity<UserMedia.MediaResponse> upsert(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UserMedia.Upsert request) {
        return mediaService.upsert(getUserId(jwt), request).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    private @NonNull UUID getUserId(@NonNull Jwt jwt) {
        return UUID.fromString(Objects.requireNonNull(jwt.getSubject(), "JWT subject must not be null"));
    }
}
