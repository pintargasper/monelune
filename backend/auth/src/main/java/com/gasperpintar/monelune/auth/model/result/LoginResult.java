package com.gasperpintar.monelune.auth.model.result;

import com.gasperpintar.monelune.auth.model.response.AuthResponse;

public record LoginResult(
        AuthResponse response,
        String refreshToken
) {
}
