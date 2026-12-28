package com.gasperpintar.monelune.auth.exception;

import com.gasperpintar.monelune.auth.model.response.ApiErrorCode;
import com.gasperpintar.monelune.auth.model.response.ApiErrorResponse;
import org.jspecify.annotations.NonNull;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            @NonNull MethodArgumentNotValidException exception,
            @NonNull HttpHeaders headers,
            @NonNull HttpStatusCode status,
            @NonNull WebRequest request
    ) {
        Map<String, String> fieldErrors = exception.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(FieldError::getField,
                        error -> error.getDefaultMessage() != null ? error.getDefaultMessage() : "Invalid value.",
                        (existing, replacement) -> existing
                ));

        ApiErrorResponse response = new ApiErrorResponse(status.value(), ApiErrorCode.AUTH_VALIDATION_FAILED, "Request validation failed.", fieldErrors);
        return handleExceptionInternal(exception, response, headers, status, request);
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            @NonNull Exception exception,
            Object body,
            @NonNull HttpHeaders headers,
            @NonNull HttpStatusCode status,
            @NonNull WebRequest request
    ) {
        ApiErrorResponse response = body instanceof ApiErrorResponse apiErrorResponse ? apiErrorResponse : createErrorResponse(status);
        return new ResponseEntity<>(response, headers, status);
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiErrorResponse> handleApiException(@NonNull ApiException exception) {
        ApiErrorResponse response = new ApiErrorResponse(exception.getStatus().value(), exception.getCode(), exception.getMessage(), Map.of());
        return ResponseEntity.status(exception.getStatus()).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleUnexpectedException(Exception exception) {
        ApiErrorResponse response = new ApiErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                ApiErrorCode.INTERNAL_ERROR,
                "An unexpected error occurred.",
                Map.of()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    private @NonNull ApiErrorResponse createErrorResponse(@NonNull HttpStatusCode status) {
        String message = status.is4xxClientError() ? "The request could not be processed." : "An unexpected error occurred.";
        return new ApiErrorResponse(status.value(), resolveErrorCode(status), message, Map.of());
    }

    private @NonNull ApiErrorCode resolveErrorCode(@NonNull HttpStatusCode status) {
        HttpStatus httpStatus = HttpStatus.resolve(status.value());
        if (httpStatus == null) return ApiErrorCode.HTTP_ERROR;
        return switch (httpStatus) {
            case UNAUTHORIZED -> ApiErrorCode.AUTH_UNAUTHORIZED;
            case FORBIDDEN -> ApiErrorCode.AUTH_FORBIDDEN;
            case NOT_FOUND -> ApiErrorCode.AUTH_NOT_FOUND;
            case CONFLICT -> ApiErrorCode.AUTH_CONFLICT;
            case TOO_MANY_REQUESTS -> ApiErrorCode.AUTH_RATE_LIMITED;
            case INTERNAL_SERVER_ERROR -> ApiErrorCode.INTERNAL_ERROR;
            default -> ApiErrorCode.HTTP_ERROR;
        };
    }
}
