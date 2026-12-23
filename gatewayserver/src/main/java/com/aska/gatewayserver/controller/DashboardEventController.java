package com.aska.gatewayserver.controller;

import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.ReactiveRedisMessageListenerContainer;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;

@RestController
public class DashboardEventController {

    public static final String PATH = "/reviewsanalyzer/core-service/api/events";
    private static final Duration STREAM_TIMEOUT = Duration.ofMinutes(5);

    private final ReactiveRedisMessageListenerContainer redis;
    private final JsonMapper json;

    public DashboardEventController(ReactiveRedisMessageListenerContainer redis, JsonMapper json) {
        this.redis = redis;
        this.json = json;
    }

    @GetMapping(path = PATH, produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<Map<String, String>>> events(JwtAuthenticationToken authentication, ServerHttpResponse response) {

        Instant expires = authentication.getToken().getExpiresAt();
        long remainingMs = Duration.between(Instant.now(), expires).toMillis();
        long timeoutMs = Math.max(1, Math.min(STREAM_TIMEOUT.toMillis(), remainingMs));

        response.getHeaders().setCacheControl(CacheControl.noStore());
        response.getHeaders().set("X-Accel-Buffering", "no");

        return redis.receiveLater(ChannelTopic.of("reviews-analyzer:dashboard:" + authentication.getName()))
                .flatMapMany(messages -> {
                    var updates = messages.map(message -> json.readValue(message.getMessage(), DashboardEvent.class))
                            .map(event -> ServerSentEvent.builder(event.data()).event(event.type()).build());

                    var heartbeat = Flux.interval(Duration.ofSeconds(15))
                            .map(tick -> comment("heartbeat"));

                    return Flux.merge(updates, heartbeat).startWith(comment("connected"));
                })
                .take(Duration.ofMillis(timeoutMs));
    }

    private ServerSentEvent<Map<String, String>> comment(String value) {
        return ServerSentEvent.<Map<String, String>>builder().comment(value).build();
    }

    private record DashboardEvent(String type, Map<String, String> data) {}
}