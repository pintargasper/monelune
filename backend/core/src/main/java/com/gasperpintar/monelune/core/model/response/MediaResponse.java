package com.gasperpintar.monelune.core.model.response;

import com.gasperpintar.monelune.core.entity.Media;
import org.jetbrains.annotations.Contract;
import org.jspecify.annotations.NonNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record MediaResponse(
        UUID id,
        Long tmdbId,
        String mediaType,
        boolean inLibrary,
        BigDecimal rating,
        Instant watchedAt,
        Instant createdAt,
        Instant updatedAt
) {

    @Contract("_ -> new")
    public static @NonNull MediaResponse from(@NonNull Media media) {
        return new MediaResponse(
                media.getId(),
                media.getTmdbId(),
                media.getMediaType().name(),
                media.isInLibrary(),
                media.getRating(),
                media.getWatchedAt(),
                media.getCreatedAt(),
                media.getUpdatedAt()
        );
    }
}
