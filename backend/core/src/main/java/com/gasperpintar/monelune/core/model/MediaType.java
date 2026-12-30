package com.gasperpintar.monelune.core.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import org.jspecify.annotations.NonNull;

public class MediaType {

    public enum Type {
        MOVIE,
        TV;

        @JsonCreator
        public static Type fromValue(@NonNull String value) {
            return Type.valueOf(value.toUpperCase());
        }

        @JsonValue
        public @NonNull String toValue() {
            return name().toLowerCase();
        }
    }
}
