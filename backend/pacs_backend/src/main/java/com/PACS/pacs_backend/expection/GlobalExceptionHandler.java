package com.PACS.pacs_backend.expection;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleException(
            ResponseStatusException exception,
            HttpServletRequest request) {

        String message = exception.getReason() != null
                ? exception.getReason()
                : "Request failed";

        log.warn("{} {} - HTTP {} - {}",
                request.getMethod(),
                request.getRequestURI(),
                exception.getStatusCode().value(),
                message
        );

        return ResponseEntity
                .status(exception.getStatusCode())
                .body(Map.of("message", message));
    }
}