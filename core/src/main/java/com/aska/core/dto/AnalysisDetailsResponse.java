
package com.aska.core.dto;

import com.aska.core.model.Analysis;
import com.aska.core.model.AnalysisAspect;
import com.aska.core.enums.AnalysisStatus;
import com.aska.core.model.AnalysisRatingDistribution;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Schema(description = "Подробные данные анализа отзывов, включая аспекты товара")
public record AnalysisDetailsResponse(
        @Schema(description = "Идентификатор анализа", example = "26")
        Long id,

        @Schema(description = "Идентификатор проекта, к которому относится анализ", example = "11")
        Long projectId,

        @Schema(description = "Статус анализа")
        AnalysisStatus status,

        @Schema(description = "Дата и время создания анализа", example = "2026-11-27T01:41:00")
        LocalDateTime createdAt,

        @Schema(description = "Дата и время начала обработки", example = "2026-11-27T01:41:05")
        LocalDateTime startedAt,

        @Schema(description = "Дата и время завершения", example = "2026-11-27T01:45:30")
        LocalDateTime finishedAt,

        @Schema(description = "Количество проанализированных отзывов", example = "120")
        int totalReviews,

        @Schema(description = "Средняя оценка по отзывам", example = "4.5")
        double averageRating,

        @Schema(description = "Количество положительных отзывов", example = "90")
        int positiveReviews,

        @Schema(description = "Количество нейтральных отзывов", example = "15")
        int neutralReviews,

        @Schema(description = "Количество отрицательных отзывов", example = "15")
        int negativeReviews,

        @Schema(description = "Краткое резюме анализа")
        String summary,

        @Schema(description = "Рекомендации для продавца")
        String recommendations,

        @Schema(description = "Текст ошибки, если анализ не удался")
        String errorMessage,

        int number,

        @Schema(description = "Распределение отзывов по оценкам от 1 до 5")
        List<RatingStat> ratingDistribution,

        @Schema(description = "Аспекты товара, которые упоминают в отзывах")
        List<Aspect> aspects
) {

    @Schema(description = "Оценка товара и количество отзывов с этой оценкой")
    public record RatingStat(
            @Schema(description = "Оценка от 1 до 5", example = "5")
            int rating,

            @Schema(description = "Количество отзывов", example = "45")
            int count
    ) {}

    @Schema(description = "Аспект товара с количеством упоминаний")
    public record Aspect(
            @Schema(description = "Название аспекта", example = "Качество ткани")
            String name,

            @Schema(description = "Категория аспекта", example = "Материал")
            String category,

            @Schema(description = "Сколько раз аспект упомянут в отзывах", example = "25")
            int mentionCount,

            @Schema(description = "Сколько упоминаний положительные", example = "20")
            int positiveMentions,

            @Schema(description = "Сколько упоминаний отрицательные", example = "5")
            int negativeMentions
    ) {
        public static Aspect from(AnalysisAspect aspect) {
            return new Aspect(
                    aspect.getName(),
                    aspect.getCategory(),
                    aspect.getMentionCount(),
                    aspect.getPositiveMentions(),
                    aspect.getNegativeMentions()
            );
        }
    }

    public static AnalysisDetailsResponse from(Analysis analysis) {

        List<RatingStat> ratingDistribution =
                analysis.getRatingDistribution().stream()
                        .sorted(Comparator.comparingInt(AnalysisRatingDistribution::getRating))
                        .map(stat -> new RatingStat(stat.getRating(), stat.getCount()))
                        .toList();

        return new AnalysisDetailsResponse(
                analysis.getAnalysisId(),
                analysis.getProject().getProjectId(),
                analysis.getStatus(),
                analysis.getCreatedAt(),
                analysis.getStartedAt(),
                analysis.getFinishedAt(),
                analysis.getTotalReviews(),
                analysis.getAverageRating(),
                analysis.getPositiveReviews(),
                analysis.getNeutralReviews(),
                analysis.getNegativeReviews(),
                analysis.getSummary(),
                analysis.getRecommendations(),
                analysis.getErrorMessage(),
                analysis.getNumber(),
                ratingDistribution,
                analysis.getAspects().stream().map(Aspect::from).toList()
        );
    }
}
