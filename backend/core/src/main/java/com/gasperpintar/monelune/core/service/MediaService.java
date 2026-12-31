package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.entity.Media;
import com.gasperpintar.monelune.core.model.UserMedia;
import com.gasperpintar.monelune.core.repository.MediaRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class MediaService {

    private static final int LIBRARY_PAGE_SIZE = 20;
    private final MediaRepository mediaRepository;

    public MediaService(MediaRepository mediaRepository) {
        this.mediaRepository = mediaRepository;
    }

    public Map<Long, UserMedia.MediaStateResponse> getStates(UUID ownerId, UserMedia.Type mediaType, Collection<Integer> tmdbIds) {
        if (ownerId == null || tmdbIds == null || tmdbIds.isEmpty()) return Map.of();
        Collection<Long> ids = tmdbIds.stream().map(Integer::longValue).toList();
        return mediaRepository.findAllByOwnerIdAndTmdbIdInAndMediaType(ownerId, ids, mediaType).stream()
                .collect(Collectors.toMap(Media::getTmdbId, UserMedia.MediaStateResponse::from));
    }

    public Page<Media> getLibraryPage(UUID ownerId, String filter, int page) {
        if (page < 1 || page > 500) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be between 1 and 500.");

        Pageable pageable = PageRequest.of(page - 1, LIBRARY_PAGE_SIZE, Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.asc("id")));
        String normalizedFilter = filter == null ? "all" : filter.trim().toLowerCase(Locale.ROOT);
        return switch (normalizedFilter) {
            case "all" -> mediaRepository.findAllByOwnerId(ownerId, pageable);
            case "library" -> mediaRepository.findAllByOwnerIdAndInLibraryTrue(ownerId, pageable);
            case "watched" -> mediaRepository.findAllByOwnerIdAndWatchedAtIsNotNull(ownerId, pageable);
            case "ratings" -> mediaRepository.findAllByOwnerIdAndRatingIsNotNull(ownerId, pageable);
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Filter must be all, library, watched or ratings.");
        };
    }

    @Transactional
    public Optional<UserMedia.MediaResponse> upsert(UUID ownerId, UserMedia.@NonNull Upsert request) {
        boolean inLibrary = request.inLibrary();
        boolean watched = request.watched();
        BigDecimal rating = request.rating();

        if (rating != null && rating.remainder(new BigDecimal("0.5")).compareTo(BigDecimal.ZERO) != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be in increments of 0.5");
        }

        Optional<Media> existingMedia = mediaRepository.findByOwnerIdAndTmdbIdAndMediaType(ownerId, request.tmdbId(), request.mediaType());
        if (!inLibrary && !watched && rating == null) {
            existingMedia.ifPresent(mediaRepository::delete);
            return Optional.empty();
        }

        Media media = existingMedia.orElseGet(() -> new Media(ownerId, request.tmdbId(), request.mediaType()));
        media.updateState(inLibrary, watched, rating);
        return Optional.of(UserMedia.MediaResponse.from(mediaRepository.saveAndFlush(media)));
    }
}
