package com.aska.core.service.impl;

import com.aska.core.dto.AnalysisResultMessage;
import com.aska.core.enums.AnalysisStatus;
import com.aska.core.enums.AnalysisUsageStatus;
import com.aska.core.events.DashboardUpdate;
import com.aska.core.model.Analysis;
import com.aska.core.model.AnalysisAspect;
import com.aska.core.model.AnalysisRatingDistribution;
import com.aska.core.repository.AnalysisRepository;
import com.aska.core.service.IAnalysisResultService;
import com.aska.core.service.IAnalysisUsageService;
import com.aska.core.service.INotificationService;
import com.aska.core.util.TransactionUtils;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalysisResultService implements IAnalysisResultService {

    private final AnalysisRepository analysisRepository;
    private final INotificationService notificationService;
    private final IAnalysisUsageService analysisUsageService;
    private final ApplicationEventPublisher events;
    private final MeterRegistry meterRegistry;

    @Transactional
    @Override
    public void apply(AnalysisResultMessage message){

        switch (message.status()){
            case COMPLETED, NO_DATA -> analysisUsageService.finish(
                    message.analysisId(), AnalysisUsageStatus.COMPLETED
            );
            case FAILED -> analysisUsageService.finish(
                    message.analysisId(), AnalysisUsageStatus.FAILED
            );
            default -> {}
        }

        Analysis analysis = analysisRepository.findById(message.analysisId()).orElse(null);
        if(analysis == null){
            return;
        }
        if(analysis.getStatus() != AnalysisStatus.PENDING && analysis.getStatus() != AnalysisStatus.PROCESSING){
            return;
        }

        analysis.setStatus(message.status());
        events.publishEvent(DashboardUpdate
                .analysis(analysis.getProject().getUser().getEmail(),
                analysis.getProject().getProjectId(),
                analysis.getAnalysisId()
        ));


        if(message.status() == AnalysisStatus.PROCESSING){
            analysis.setStartedAt(LocalDateTime.now());
            notificationService.create(analysis, "Aнализ № " + analysis.getNumber(), "Начался анализ отзывов товара: " + analysis.getProject().getProductName());
            return;
        }

        analysis.setFinishedAt(LocalDateTime.now());
        analysis.setErrorMessage(message.errorMessage());

        if(message.status() == AnalysisStatus.COMPLETED){
            TransactionUtils.executeAfterCommit(() ->
                    meterRegistry.timer("analyses.duration").record(Duration.between(analysis.getCreatedAt(), LocalDateTime.now()))
            );
            analysis.setTotalReviews(message.totalReviews());
            analysis.setAverageRating(message.averageRating());
            analysis.setPositiveReviews(message.positiveReviews());
            analysis.setNeutralReviews(message.neutralReviews());
            analysis.setNegativeReviews(message.negativeReviews());
            analysis.setSummary(message.summary());
            analysis.setRecommendations(message.recommendations());

            List<AnalysisRatingDistribution> distribution =
                    message.ratingDistribution() == null ? new ArrayList<>()
                            : message.ratingDistribution().stream()
                            .map(dto -> {
                                AnalysisRatingDistribution stat = new AnalysisRatingDistribution();
                                stat.setRating(dto.rating());
                                stat.setCount(dto.count());
                                stat.setAnalysis(analysis);
                                return stat;
                            })
                            .toList();

            analysis.getRatingDistribution().clear();
            analysis.getRatingDistribution().addAll(distribution);

            analysis.getAspects().clear();
            analysis.getAspects().addAll(
                    message.aspects().stream().map(a -> {
                           AnalysisAspect aspect = new AnalysisAspect();
                           aspect.setName(a.name());
                           aspect.setCategory(a.category());
                           aspect.setMentionCount(a.mentionCount());
                           aspect.setPositiveMentions(a.positiveMentions());
                           aspect.setNegativeMentions(a.negativeMentions());
                           aspect.setAnalysis(analysis);
                           return aspect;
                    })
                    .toList());

            notificationService.create(analysis, "Aнализ № " + analysis.getNumber(), "Анализ отзывов товара: " + analysis.getProject().getProductName() + " успешно завершён.");
            TransactionUtils.executeAfterCommit(() ->
                    meterRegistry.counter("analyses.completed").increment()
            );
        }

        if (message.status() == AnalysisStatus.FAILED) {
            String notificationMessage = "Не удалось выполнить анализ товара: " +
                    analysis.getProject().getProductName() + ". " + message.errorMessage();
            if (notificationMessage.length() > 255) {
                notificationMessage = notificationMessage.substring(0, 252) + "...";
            }
            notificationService.create(analysis, "Ошибка анализа № " + analysis.getNumber(), notificationMessage);
            TransactionUtils.executeAfterCommit(() ->
                    meterRegistry.counter("analyses.failed").increment()
            );
        }

        if (message.status() == AnalysisStatus.NO_DATA) {
            notificationService.create(analysis, "Aнализ № " + analysis.getNumber(),
                    "Не удалось выполнить анализ товара: " + analysis.getProject().getProductName() + ". " + "Нет отзывов.");
            TransactionUtils.executeAfterCommit(() ->
                    meterRegistry.counter("analyses.no_data").increment()
            );
        }
    }


}
