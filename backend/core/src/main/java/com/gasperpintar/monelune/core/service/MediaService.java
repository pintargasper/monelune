package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.entity.Media;
import com.gasperpintar.monelune.core.model.request.MediaRequest;
import com.gasperpintar.monelune.core.model.response.MediaResponse;
import com.gasperpintar.monelune.core.repository.MediaRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class MediaService {

    private final MediaRepository mediaRepository;

    public MediaService(MediaRepository mediaRepository) {
        this.mediaRepository = mediaRepository;
    }

    public List<MediaResponse> getAll(UUID ownerId) {
        return mediaRepository.findAllByOwnerIdOrderByUpdatedAtDesc(ownerId).stream().map(MediaResponse::from).toList();
    }

    public List<MediaResponse> getLibrary(UUID ownerId) {
        return mediaRepository.findAllByOwnerIdAndInLibraryTrueOrderByUpdatedAtDesc(ownerId).stream().map(MediaResponse::from).toList();
    }

    public List<MediaResponse> getWatched(UUID ownerId) {
        return mediaRepository.findAllByOwnerIdAndWatchedAtIsNotNullOrderByUpdatedAtDesc(ownerId).stream().map(MediaResponse::from).toList();
    }

    public List<MediaResponse> getRatings(UUID ownerId) {
        return mediaRepository.findAllByOwnerIdAndRatingIsNotNullOrderByUpdatedAtDesc(ownerId).stream().map(MediaResponse::from).toList();
    }

    @Transactional
    public MediaResponse add(UUID ownerId, MediaRequest.@NonNull Add request) {
        Media media = mediaRepository
                .findByOwnerIdAndTmdbIdAndMediaType(ownerId, request.tmdbId(), request.mediaType())
                .orElseGet(() -> new Media(ownerId, request.tmdbId(), request.mediaType()));
        media.updateLibraryStatus(request.inLibrary());
        media.updateWatchedStatus(request.watched());
        return MediaResponse.from(mediaRepository.saveAndFlush(media));
    }

    @Transactional
    public MediaResponse updateLibraryStatus(UUID id, UUID ownerId, MediaRequest.@NonNull Library request) {
        Media media = findUserMedia(id, ownerId);
        media.updateLibraryStatus(request.inLibrary());
        return MediaResponse.from(mediaRepository.saveAndFlush(media));
    }

    @Transactional
    public MediaResponse updateWatchedStatus(UUID id, UUID ownerId, MediaRequest.@NonNull Watched request) {
        Media media = findUserMedia(id, ownerId);
        media.updateWatchedStatus(request.watched());
        return MediaResponse.from(mediaRepository.saveAndFlush(media));
    }

    @Transactional
    public MediaResponse updateRating(UUID id, UUID ownerId, MediaRequest.@NonNull Rating request) {
        Media media = findUserMedia(id, ownerId);
        BigDecimal rating = request.rating();
        if (rating.remainder(new BigDecimal("0.5")).compareTo(BigDecimal.ZERO) != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be in increments of 0.5");
        }

        media.updateRating(rating);
        return MediaResponse.from(mediaRepository.saveAndFlush(media));
    }

    @Transactional
    public void delete(UUID id, UUID ownerId) {
        mediaRepository.delete(findUserMedia(id, ownerId));
    }

    private @NonNull Media findUserMedia(UUID id, UUID ownerId) {
        return mediaRepository.findByIdAndOwnerId(id, ownerId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found"));
    }
}
