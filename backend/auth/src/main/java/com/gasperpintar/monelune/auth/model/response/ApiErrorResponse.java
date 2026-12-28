package com.gasperpintar.monelune.auth.model.response;

import java.util.Map;

public record ApiErrorResponse(
        int status,
        ApiErrorCode code,
        String message,
        Map<String, String> fieldErrors
) {
}
