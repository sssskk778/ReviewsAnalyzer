package com.aska.gatewayserver.config;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.util.Map;

@Component
public class GatewaySecurityErrors {

    private final JsonMapper json;

    public GatewaySecurityErrors(JsonMapper json) {
        this.json = json;
    }

    public Mono<Void> unauthorized(ServerWebExchange exchange, AuthenticationException error) {
        String challenge = "Bearer";
        if (error instanceof OAuth2AuthenticationException oauthError
                && "invalid_token".equals(oauthError.getError().getErrorCode())) {
            challenge = "Bearer error=\"invalid_token\"";
        }
        var headers = exchange.getResponse().getHeaders();
        headers.set(HttpHeaders.WWW_AUTHENTICATE, challenge);
        headers.set("reviews-analyzer-error-reason", "Authentication failed");
        return writeError(exchange, HttpStatus.UNAUTHORIZED, "Требуется вход в аккаунт");
    }

    public Mono<Void> forbidden(ServerWebExchange exchange, AccessDeniedException error) {
        exchange.getResponse().getHeaders().set("reviews-analyzer-denied-reason", "Authorization failed");
        return writeError(exchange, HttpStatus.FORBIDDEN, "Доступ запрещен");
    }

    private Mono<Void> writeError(ServerWebExchange exchange, HttpStatus status, String message) {
        var response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        var body = Map.of(
                "path", exchange.getRequest().getURI().getRawPath(),
                "status", status.value(),
                "message", message,
                "timestamp", Instant.now().toString(),
                "errors", Map.of()
        );
        return response.writeWith(Mono.fromSupplier(() -> response.bufferFactory().wrap(json.writeValueAsBytes(body))));
    }
}