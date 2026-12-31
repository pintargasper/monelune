
package com.gasperpintar.monelune.core.repository;

import com.gasperpintar.monelune.core.entity.Media;
import com.gasperpintar.monelune.core.model.UserMedia;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MediaRepository extends JpaRepository<Media, UUID> {

    Optional<Media> findByOwnerIdAndTmdbIdAndMediaType(UUID ownerId, Long tmdbId, UserMedia.Type mediaType);
    List<Media> findAllByOwnerIdAndTmdbIdInAndMediaType(UUID ownerId, Collection<Long> tmdbIds, UserMedia.Type mediaType);
    Page<Media> findAllByOwnerId(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndInLibraryTrue(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndWatchedAtIsNotNull(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndRatingIsNotNull(UUID ownerId, Pageable pageable);
}
