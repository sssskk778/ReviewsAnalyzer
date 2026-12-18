package com.aska.core.events;

import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class DashboardEventStream {

    private final Map<String, Set<SseEmitter>> connections = new ConcurrentHashMap<>();

    public SseEmitter subscribe(String email, long timeoutMs) {
        SseEmitter emitter = new SseEmitter(timeoutMs);
        emitter.onCompletion(() -> remove(email, emitter));
        emitter.onError(error -> remove(email, emitter));
        emitter.onTimeout(() -> {
            remove(email, emitter);
            emitter.complete();
        });

        connections.compute(email, (key, current) -> {
            Set<SseEmitter> emitters = current == null ? ConcurrentHashMap.newKeySet() : current;
            emitters.add(emitter);
            return emitters;
        });

        send(email, emitter, SseEmitter.event().comment("connected"));
        return emitter;
    }

    @TransactionalEventListener
    public void publish(DashboardUpdate update) {
        Set<SseEmitter> emitters = connections.get(update.email());
        if (emitters == null) {
            return;
        }

        for (SseEmitter emitter : emitters) {
            SseEmitter.SseEventBuilder event = update.analysisId() == null
                    ? SseEmitter.event().name("notifications-changed").data(Map.of(), MediaType.APPLICATION_JSON)
                    : SseEmitter.event().name("analysis-changed")
                        .data(Map.of("analysisId", update.analysisId().toString(),
                                "projectId", update.projectId().toString()), MediaType.APPLICATION_JSON);
            send(update.email(), emitter, event);
        }
    }

    @Scheduled(fixedDelay = 15_000)
    public void heartbeat() {
        connections.forEach((email, emitters) ->
                emitters.forEach(emitter -> send(email, emitter, SseEmitter.event().comment("heartbeat"))));
    }

    private void send(String email, SseEmitter emitter, SseEmitter.SseEventBuilder event) {
        try {
            emitter.send(event);
        } catch (IOException | IllegalStateException ignored) {
            remove(email, emitter);
        }
    }

    private void remove(String email, SseEmitter emitter) {
        connections.computeIfPresent(email, (key, emitters) -> {
            emitters.remove(emitter);
            return emitters.isEmpty() ? null : emitters;
        });
    }
}
