package com.aska.core.events;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class DashboardEventPublisher {

    private final StringRedisTemplate redis;
    private final JsonMapper json;

    @TransactionalEventListener
    public void publish(DashboardUpdate update) {

        String type;
        Map<String, String> data;

        if (update.analysisId() == null) {
            type = "notifications-changed";
            data = Map.of();
        } else {
            type = "analysis-changed";
            data = Map.of(
                    "analysisId", update.analysisId().toString(),
                    "projectId", update.projectId().toString());
        }

        String payload = json.writeValueAsString(Map.of("type", type, "data", data));

        try {
            redis.convertAndSend("reviews-analyzer:dashboard:" + update.email(), payload);
        } catch (DataAccessException failure) {
            log.warn("Не удалось опубликовать событие дашборда после коммита: {}", type, failure);
        }
    }
}