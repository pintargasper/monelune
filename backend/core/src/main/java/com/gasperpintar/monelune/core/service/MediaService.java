package com.gasperpintar.monelune.core.service;

import com.gasperpintar.monelune.core.entity.UserMedia;
import com.gasperpintar.monelune.core.model.Media;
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

    private final MediaRepository userMediaRepository;

    public MediaService(MediaRepository userMediaRepository) {
        this.userMediaRepository = userMediaRepository;
    }

    public List<MediaResponse> getAll(UUID ownerId) {
        return userMediaRepository.findAllByOwnerIdOrderByUpdatedAtDesc(ownerId).stream().map(MediaResponse::from).toList();
    }

    public List<MediaResponse> getByStatus(UUID ownerId, Media.Status status) {
        return userMediaRepository.findAllByOwnerIdAndStatusOrderByUpdatedAtDesc(ownerId, status).stream().map(MediaResponse::from).toList();
    }

    public List<MediaResponse> getRatings(UUID ownerId) {
        return userMediaRepository.findAllByOwnerIdAndRatingIsNotNullOrderByUpdatedAtDesc(ownerId).stream().map(MediaResponse::from).toList();
    }

    @Transactional
    public MediaResponse add(UUID ownerId, MediaRequest.@NonNull Add request) {
        if (userMediaRepository.existsByOwnerIdAndTmdbIdAndMediaType(ownerId, request.tmdbId(), request.mediaType())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Media already exists in your library");
        }
        UserMedia userMedia = new UserMedia(ownerId, request.tmdbId(), request.mediaType());
        return MediaResponse.from(userMediaRepository.saveAndFlush(userMedia));
    }

    @Transactional
    public MediaResponse updateStatus(UUID id, UUID ownerId, MediaRequest.@NonNull Status request) {
        UserMedia userMedia = findUserMedia(id, ownerId);
        userMedia.updateStatus(request.status());
        return MediaResponse.from(userMediaRepository.saveAndFlush(userMedia));
    }

    @Transactional
    public MediaResponse updateRating(UUID id, UUID ownerId, MediaRequest.@NonNull Rating request) {
        UserMedia userMedia = findUserMedia(id, ownerId);
        BigDecimal rating = request.rating();
        if (rating.remainder(new BigDecimal("0.5")).compareTo(BigDecimal.ZERO) != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be in increments of 0.5");
        }
        userMedia.updateRating(rating);
        return MediaResponse.from(userMediaRepository.saveAndFlush(userMedia));
    }

    @Transactional
    public void delete(UUID id, UUID ownerId) {
        UserMedia userMedia = findUserMedia(id, ownerId);
        userMediaRepository.delete(userMedia);
    }

    private @NonNull UserMedia findUserMedia(UUID id, UUID ownerId) {
        return userMediaRepository.findByIdAndOwnerId(id, ownerId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found in your library"));
    }
}
