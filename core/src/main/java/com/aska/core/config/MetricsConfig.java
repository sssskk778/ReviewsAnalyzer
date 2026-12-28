package com.aska.core.config;

import com.aska.core.enums.AnalysisStatus;
import com.aska.core.repository.AnalysisRepository;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class MetricsConfig {

    private final MeterRegistry meterRegistry;
    private final AnalysisRepository analysisRepository;

    @PostConstruct
    public void registerMetrics() {

        meterRegistry.counter("analyses.created");

        meterRegistry.counter("analyses.completed");

        meterRegistry.counter("analyses.failed");

        meterRegistry.counter("analyses.no_data");

        meterRegistry.counter("projects.created");

        meterRegistry.timer("analyses.duration");

        Gauge.builder("analyses.processing", analysisRepository,
                        repository -> repository.countByStatus(AnalysisStatus.PROCESSING))
                .register(meterRegistry);

        Gauge.builder("analyses.pending", analysisRepository,
                        repository -> repository.countByStatus(AnalysisStatus.PENDING))
                .register(meterRegistry);
    }

}
