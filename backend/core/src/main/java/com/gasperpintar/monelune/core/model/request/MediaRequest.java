package com.gasperpintar.monelune.core.model.request;

import com.gasperpintar.monelune.core.model.MediaType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class MediaRequest {

    public record Upsert(

            @NotNull
            MediaType.Type mediaType,

            @NotNull
            @Positive
            Long tmdbId,

            @NotNull
            Boolean inLibrary,

            @NotNull
            Boolean watched,

            @DecimalMin("0.5")
            @DecimalMax("10.0")
            @Digits(integer = 2, fraction = 1)
            BigDecimal rating
    ) {}
}
