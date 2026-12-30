package com.gasperpintar.monelune.core.entity;

import com.gasperpintar.monelune.core.model.MediaType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Getter
@Entity
@Table(
        name = "media",
        schema = "monelune_core",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_media_owner_tmdb",
                        columnNames = {"owner_id", "tmdb_id", "media_type"}
                )
        },
        indexes = {
                @Index(name = "idx_media_owner_id", columnList = "owner_id"),
                @Index(name = "idx_media_owner_library", columnList = "owner_id, in_library"),
                @Index(name = "idx_media_owner_watched", columnList = "owner_id, watched_at"),
                @Index(name = "idx_media_owner_rating", columnList = "owner_id, rating")
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Media {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "id", nullable = false, updatable = false, length = 36)
    private UUID id;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "owner_id", nullable = false, length = 36)
    private UUID ownerId;

    @Column(name = "tmdb_id", nullable = false)
    private Long tmdbId;

    @Enumerated(EnumType.STRING)
    @Column(name = "media_type", nullable = false, length = 10)
    private MediaType.Type mediaType;

    @Column(name = "in_library", nullable = false)
    private boolean inLibrary = true;

    @Column(name = "rating", precision = 3, scale = 1)
    private BigDecimal rating;

    @Column(name = "watched_at")
    private Instant watchedAt;

    @SuppressWarnings("unused")
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @SuppressWarnings("unused")
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Media(UUID ownerId, Long tmdbId, MediaType.Type mediaType) {
        this.ownerId = ownerId;
        this.tmdbId = tmdbId;
        this.mediaType = mediaType;
    }

    public void updateLibraryStatus(boolean inLibrary) {
        this.inLibrary = inLibrary;
    }

    public void updateWatchedStatus(boolean watched) {
        this.watchedAt = watched ? Instant.now() : null;
    }

    public void updateRating(BigDecimal rating) {
        this.rating = rating;
    }
}
