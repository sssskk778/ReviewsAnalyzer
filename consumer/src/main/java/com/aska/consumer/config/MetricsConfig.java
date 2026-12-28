package com.aska.consumer.config;

import io.micrometer.core.instrument.MeterRegistry;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class MetricsConfig {

    private final MeterRegistry meterRegistry;

    @PostConstruct
    public void registerMetrics() {
        meterRegistry.counter("reviews.parsed");

        meterRegistry.timer("reviews.parsing.duration", "marketplace", "wildberries");

        meterRegistry.counter("parser.errors", "marketplace", "wildberries");
    }
}
