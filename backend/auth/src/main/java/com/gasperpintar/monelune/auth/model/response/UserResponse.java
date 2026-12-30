package com.gasperpintar.monelune.auth.model.response;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String username,
        String email,
        Set<String> roles,
        boolean enabled,
        Instant createdAt
) {
}
