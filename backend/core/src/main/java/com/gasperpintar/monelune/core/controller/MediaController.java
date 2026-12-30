package com.gasperpintar.monelune.core.controller;

import com.gasperpintar.monelune.core.model.Media;
import com.gasperpintar.monelune.core.model.request.MediaRequest;
import com.gasperpintar.monelune.core.model.response.MediaResponse;
import com.gasperpintar.monelune.core.service.MediaService;
import jakarta.validation.Valid;
import org.jspecify.annotations.NonNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/core/library")
public class MediaController {

    private final MediaService userMediaService;

    public MediaController(MediaService userMediaService) {
        this.userMediaService = userMediaService;
    }

    @GetMapping
    public List<MediaResponse> getAll(@AuthenticationPrincipal Jwt jwt) {
        return userMediaService.getAll(getUserId(jwt));
    }

    @GetMapping("/watchlist")
    public List<MediaResponse> getWatchlist(@AuthenticationPrincipal Jwt jwt) {
        return userMediaService.getByStatus(getUserId(jwt), Media.Status.WATCHLIST);
    }

    @GetMapping("/watched")
    public List<MediaResponse> getWatched(@AuthenticationPrincipal Jwt jwt) {
        return userMediaService.getByStatus(getUserId(jwt), Media.Status.WATCHED);
    }

    @GetMapping("/ratings")
    public List<MediaResponse> getRatings(@AuthenticationPrincipal Jwt jwt) {
        return userMediaService.getRatings(getUserId(jwt));
    }

    @PostMapping
    public ResponseEntity<MediaResponse> add(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody MediaRequest.Add request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userMediaService.add(getUserId(jwt), request));
    }

    @PatchMapping("/{id}/status")
    public MediaResponse updateStatus(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @Valid @RequestBody MediaRequest.Status request) {
        return userMediaService.updateStatus(id, getUserId(jwt), request);
    }

    @PatchMapping("/{id}/rating")
    public MediaResponse updateRating(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @Valid @RequestBody MediaRequest.Rating request) {
        return userMediaService.updateRating(id, getUserId(jwt), request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        userMediaService.delete(id, getUserId(jwt));
        return ResponseEntity.noContent().build();
    }

    private @NonNull UUID getUserId(@NonNull Jwt jwt) {
        return UUID.fromString(Objects.requireNonNull(jwt.getSubject(), "JWT subject must not be null"));
    }
}
