package com.gasperpintar.monelune.core.repository;

import com.gasperpintar.monelune.core.entity.Media;
import com.gasperpintar.monelune.core.model.UserMedia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MediaRepository extends JpaRepository<Media, UUID> {

    Optional<Media> findByOwnerIdAndTmdbIdAndMediaType(UUID ownerId, Long tmdbId, UserMedia.Type mediaType);
}
