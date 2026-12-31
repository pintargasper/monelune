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

    long countByOwnerId(UUID ownerId);
    long countByOwnerIdAndInLibraryTrue(UUID ownerId);
    long countByOwnerIdAndWatchedAtIsNotNull(UUID ownerId);
    long countByOwnerIdAndRatingIsNotNull(UUID ownerId);
    long countByOwnerIdAndMediaType(UUID ownerId, UserMedia.Type mediaType);
    long countByOwnerIdAndMediaTypeAndInLibraryTrue(UUID ownerId, UserMedia.Type mediaType);
    long countByOwnerIdAndMediaTypeAndWatchedAtIsNotNull(UUID ownerId, UserMedia.Type mediaType);
    long countByOwnerIdAndMediaTypeAndRatingIsNotNull(UUID ownerId, UserMedia.Type mediaType);

    Optional<Media> findByOwnerIdAndTmdbIdAndMediaType(UUID ownerId, Long tmdbId, UserMedia.Type mediaType);
    List<Media> findAllByOwnerIdAndTmdbIdInAndMediaType(UUID ownerId, Collection<Long> tmdbIds, UserMedia.Type mediaType);

    Page<Media> findAllByOwnerId(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndInLibraryTrue(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndWatchedAtIsNotNull(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndRatingIsNotNull(UUID ownerId, Pageable pageable);
    Page<Media> findAllByOwnerIdAndMediaType(UUID ownerId, UserMedia.Type mediaType, Pageable pageable);
    Page<Media> findAllByOwnerIdAndMediaTypeAndInLibraryTrue(UUID ownerId, UserMedia.Type mediaType, Pageable pageable);
    Page<Media> findAllByOwnerIdAndMediaTypeAndWatchedAtIsNotNull(UUID ownerId, UserMedia.Type mediaType, Pageable pageable);
    Page<Media> findAllByOwnerIdAndMediaTypeAndRatingIsNotNull(UUID ownerId, UserMedia.Type mediaType, Pageable pageable);
}
