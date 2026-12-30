package com.gasperpintar.monelune.core.model.request;

import com.gasperpintar.monelune.core.model.Media;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class MediaRequest {

    public record Rating(

            @NotNull
            @DecimalMin("0.5")
            @DecimalMax("10.0")
            @Digits(integer = 2, fraction = 1)
            BigDecimal rating
    ) {}

    public record Status(

            @NotNull
            Media.Status status
    ) {}

    public record Add(

            @NotNull
            @Positive
            Long tmdbId,

            @NotNull
            Media.Type mediaType
    ) {}
}
