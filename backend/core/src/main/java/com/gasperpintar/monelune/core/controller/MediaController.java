package com.gasperpintar.monelune.core.controller;

import com.gasperpintar.monelune.core.model.UserMedia;
import com.gasperpintar.monelune.core.service.MediaService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.jspecify.annotations.NonNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;
import java.util.UUID;

@Validated
@RestController
@RequestMapping("/api/v1/core/library")
public class MediaController {

    private final MediaService mediaService;

    public MediaController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @GetMapping("/{mediaType}/{tmdbId}")
    public UserMedia.MediaStateResponse getState(@AuthenticationPrincipal Jwt jwt, @PathVariable String mediaType, @PathVariable @Positive Long tmdbId) {
        UserMedia.Type type;
        try {
            type = UserMedia.Type.fromValue(mediaType);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Media type must be 'movie' or 'tv'");
        }
        return mediaService.getState(getUserId(jwt), type, tmdbId);
    }

    @PutMapping
    public ResponseEntity<UserMedia.MediaResponse> upsert(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UserMedia.Upsert request) {
        return mediaService.upsert(getUserId(jwt), request).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    private @NonNull UUID getUserId(@NonNull Jwt jwt) {
        return UUID.fromString(Objects.requireNonNull(jwt.getSubject(), "JWT subject must not be null"));
    }
}
