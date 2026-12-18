package com.aska.core.controller;

import com.aska.core.events.DashboardEventStream;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.async.AsyncRequestNotUsableException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Duration;
import java.time.Instant;

@RestController
@RequiredArgsConstructor
public class DashboardEventController {

    private static final long STREAM_TIMEOUT_MS = Duration.ofMinutes(5).toMillis();

    private final DashboardEventStream events;

    @GetMapping(value = "/api/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> events(JwtAuthenticationToken authentication) {
        Instant expiry = authentication.getToken().getExpiresAt();

        long timeoutMs = STREAM_TIMEOUT_MS;
        if (expiry != null) {
            long remainingMs = Duration.between(Instant.now(), expiry).toMillis();
            timeoutMs = Math.max(1, Math.min(STREAM_TIMEOUT_MS, remainingMs));
        }

        return ResponseEntity.ok()
                .contentType(MediaType.TEXT_EVENT_STREAM)
                .cacheControl(CacheControl.noStore())
                .header("X-Accel-Buffering", "no")
                .body(events.subscribe(authentication.getName(), timeoutMs));
    }

    @ExceptionHandler(AsyncRequestNotUsableException.class)
    public void disconnected() {

    }
}
