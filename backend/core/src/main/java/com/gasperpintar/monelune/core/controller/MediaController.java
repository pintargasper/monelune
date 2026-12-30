package com.gasperpintar.monelune.core.controller;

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

    private final MediaService mediaService;

    public MediaController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @GetMapping
    public List<MediaResponse> getAll(@AuthenticationPrincipal Jwt jwt) {
        return mediaService.getLibrary(getUserId(jwt));
    }

    @GetMapping("/all")
    public List<MediaResponse> getAllMedia(@AuthenticationPrincipal Jwt jwt) {
        return mediaService.getAll(getUserId(jwt));
    }

    @GetMapping("/watched")
    public List<MediaResponse> getWatched(@AuthenticationPrincipal Jwt jwt) {
        return mediaService.getWatched(getUserId(jwt));
    }

    @GetMapping("/ratings")
    public List<MediaResponse> getRatings(@AuthenticationPrincipal Jwt jwt) {
        return mediaService.getRatings(getUserId(jwt));
    }

    @PostMapping
    public ResponseEntity<MediaResponse> add(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody MediaRequest.Add request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mediaService.add(getUserId(jwt), request));
    }

    @PatchMapping("/{id}/library")
    public MediaResponse updateLibraryStatus(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @Valid @RequestBody MediaRequest.Library request) {
        return mediaService.updateLibraryStatus(id, getUserId(jwt), request);
    }

    @PatchMapping("/{id}/watched")
    public MediaResponse updateWatchedStatus(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @Valid @RequestBody MediaRequest.Watched request) {
        return mediaService.updateWatchedStatus(id, getUserId(jwt), request);
    }

    @PatchMapping("/{id}/rating")
    public MediaResponse updateRating(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @Valid @RequestBody MediaRequest.Rating request) {
        return mediaService.updateRating(id, getUserId(jwt), request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        mediaService.delete(id, getUserId(jwt));
        return ResponseEntity.noContent().build();
    }

    private @NonNull UUID getUserId(@NonNull Jwt jwt) {
        return UUID.fromString(Objects.requireNonNull(jwt.getSubject(), "JWT subject must not be null"));
    }
}
