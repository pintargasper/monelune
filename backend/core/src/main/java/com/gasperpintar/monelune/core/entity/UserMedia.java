package com.gasperpintar.monelune.core.entity;

import com.gasperpintar.monelune.core.model.Media;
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
        name = "user_media",
        schema = "monelune_core",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_media_owner_tmdb",
                        columnNames = {"owner_id", "tmdb_id", "media_type"}
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserMedia {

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
    private Media.Type mediaType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private Media.Status status;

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

    public UserMedia(UUID ownerId, Long tmdbId, Media.Type mediaType) {
        this.ownerId = ownerId;
        this.tmdbId = tmdbId;
        this.mediaType = mediaType;
        this.status = Media.Status.WATCHLIST;
    }

    public void updateStatus(Media.Status status) {
        this.status = status;
        this.watchedAt = status == Media.Status.WATCHED ? Instant.now() : null;
    }

    public void updateRating(BigDecimal rating) {
        this.rating = rating;
    }
}
