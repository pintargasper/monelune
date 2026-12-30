package com.gasperpintar.monelune.core.controller;

import com.gasperpintar.monelune.core.model.request.MediaRequest;
import com.gasperpintar.monelune.core.model.response.MediaResponse;
import com.gasperpintar.monelune.core.service.MediaService;
import jakarta.validation.Valid;
import org.jspecify.annotations.NonNull;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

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

    @PutMapping
    public ResponseEntity<MediaResponse> upsert(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody MediaRequest.Upsert request) {
        return mediaService.upsert(getUserId(jwt), request).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    private @NonNull UUID getUserId(@NonNull Jwt jwt) {
        return UUID.fromString(Objects.requireNonNull(jwt.getSubject(), "JWT subject must not be null"));
    }
}
