CREATE TABLE user_media (
    id CHAR(36) PRIMARY KEY NOT NULL,
    owner_id CHAR(36) NOT NULL,
    tmdb_id BIGINT NOT NULL,
    media_type VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL,
    rating DECIMAL(3, 1) NULL,
    watched_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT uk_user_media_owner_tmdb UNIQUE (owner_id, tmdb_id, media_type),
    CONSTRAINT chk_user_media_type CHECK (media_type IN ('MOVIE', 'TV')),
    CONSTRAINT chk_user_media_status CHECK (status IN ('WATCHLIST', 'WATCHED')),
    CONSTRAINT chk_user_media_rating CHECK (rating IS NULL OR (rating >= 0.5 AND rating <= 10.0 AND MOD(rating * 10, 5) = 0)),

    INDEX idx_user_media_owner_id (owner_id),
    INDEX idx_user_media_owner_status (owner_id, status),
    INDEX idx_user_media_owner_rating (owner_id, rating)
)
