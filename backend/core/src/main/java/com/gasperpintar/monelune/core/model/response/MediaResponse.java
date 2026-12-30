package com.gasperpintar.monelune.core.model.response;

import com.gasperpintar.monelune.core.entity.UserMedia;
import org.jetbrains.annotations.Contract;
import org.jspecify.annotations.NonNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record MediaResponse(
        UUID id,
        Long tmdbId,
        String mediaType,
        String status,
        BigDecimal rating,
        Instant watchedAt,
        Instant createdAt,
        Instant updatedAt
) {

    @Contract("_ -> new")
    public static @NonNull MediaResponse from(@NonNull UserMedia userMedia) {
        return new MediaResponse(
                userMedia.getId(),
                userMedia.getTmdbId(),
                userMedia.getMediaType().name(),
                userMedia.getStatus().name(),
                userMedia.getRating(),
                userMedia.getWatchedAt(),
                userMedia.getCreatedAt(),
                userMedia.getUpdatedAt()
        );
    }
}
