
package com.gasperpintar.monelune.core.repository;

import com.gasperpintar.monelune.core.entity.UserMedia;
import com.gasperpintar.monelune.core.model.Media;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MediaRepository extends JpaRepository<UserMedia, UUID> {

    List<UserMedia> findAllByOwnerIdOrderByUpdatedAtDesc(UUID ownerId);
    List<UserMedia> findAllByOwnerIdAndStatusOrderByUpdatedAtDesc(UUID ownerId, Media.Status status);
    List<UserMedia> findAllByOwnerIdAndRatingIsNotNullOrderByUpdatedAtDesc(UUID ownerId);
    Optional<UserMedia> findByIdAndOwnerId(UUID id, UUID ownerId);

    boolean existsByOwnerIdAndTmdbIdAndMediaType(UUID ownerId, Long tmdbId, Media.Type mediaType);
}
