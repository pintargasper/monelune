package com.gasperpintar.monelune.core.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import com.gasperpintar.monelune.core.entity.Media;
import jakarta.validation.constraints.*;
import org.jetbrains.annotations.Contract;
import org.jspecify.annotations.NonNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class UserMedia {

    public enum Type {
        MOVIE,
        TV;

        @JsonCreator
        public static Type fromValue(@NonNull String value) {
            return Type.valueOf(value.toUpperCase());
        }

        @JsonValue
        public @NonNull String toValue() {
            return name().toLowerCase();
        }
    }

    public record Upsert(

            @NotNull
            UserMedia.Type mediaType,

            @NotNull
            @Positive
            Long tmdbId,

            @NotNull
            Boolean inLibrary,

            @NotNull
            Boolean watched,

            @DecimalMin("0.5")
            @DecimalMax("10.0")
            @Digits(integer = 2, fraction = 1)
            BigDecimal rating
    ) {}

    public record MediaStateResponse(
            boolean inLibrary,
            boolean watched,
            BigDecimal rating
    ) {

        @Contract("_ -> new")
        public static @NonNull MediaStateResponse from(@NonNull Media media) {
            return new MediaStateResponse(media.isInLibrary(), media.getWatchedAt() != null, media.getRating());
        }

        @Contract(" -> new")
        public static @NonNull MediaStateResponse empty() {
            return new MediaStateResponse(false, false, null);
        }
    }

    public record MediaResponse(
            UUID id,
            Long tmdbId,
            UserMedia.Type mediaType,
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
                    media.getMediaType(),
                    media.isInLibrary(),
                    media.getRating(),
                    media.getWatchedAt(),
                    media.getCreatedAt(),
                    media.getUpdatedAt()
            );
        }
    }

    public record LibraryStatsResponse(
            long total,
            long inLibrary,
            long watched,
            long rated
    ) {}
}
