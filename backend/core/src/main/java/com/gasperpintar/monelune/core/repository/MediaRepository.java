package com.gasperpintar.monelune.core.repository;

import com.gasperpintar.monelune.core.entity.Media;
import com.gasperpintar.monelune.core.model.MediaType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MediaRepository extends JpaRepository<Media, UUID> {

    List<Media> findAllByOwnerIdOrderByUpdatedAtDesc(UUID ownerId);
    List<Media> findAllByOwnerIdAndInLibraryTrueOrderByUpdatedAtDesc(UUID ownerId);
    List<Media> findAllByOwnerIdAndWatchedAtIsNotNullOrderByUpdatedAtDesc(UUID ownerId);
    List<Media> findAllByOwnerIdAndRatingIsNotNullOrderByUpdatedAtDesc(UUID ownerId);

    Optional<Media> findByIdAndOwnerId(UUID id, UUID ownerId);
    Optional<Media> findByOwnerIdAndTmdbIdAndMediaType(UUID ownerId, Long tmdbId, MediaType.Type mediaType);
}
