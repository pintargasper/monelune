CREATE TABLE media (
    id CHAR(36) PRIMARY KEY NOT NULL,
    owner_id CHAR(36) NOT NULL,
    tmdb_id BIGINT NOT NULL,
    media_type VARCHAR(10) NOT NULL,
    in_library BOOLEAN NOT NULL DEFAULT TRUE,
    rating DECIMAL(3, 1) NULL,
    watched_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT uk_media_owner_tmdb UNIQUE (owner_id, tmdb_id, media_type),
    CONSTRAINT chk_media_type CHECK (media_type IN ('MOVIE', 'TV')),
    CONSTRAINT chk_media_rating CHECK (rating IS NULL OR (rating >= 0.5 AND rating <= 10.0 AND MOD(rating * 10, 5) = 0)),

    INDEX idx_media_owner_id (owner_id),
    INDEX idx_media_owner_library (owner_id, in_library),
    INDEX idx_media_owner_watched (owner_id, watched_at),
    INDEX idx_media_owner_rating (owner_id, rating)
);
