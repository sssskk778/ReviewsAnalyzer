package com.aska.core.dto;

import com.aska.core.enums.AnalysisStatus;

import java.util.List;

public record AnalysisResultMessage(Long analysisId,
                                    AnalysisStatus status,
                                    int totalReviews,
                                    double averageRating,
                                    int positiveReviews,
                                    int neutralReviews,
                                    int negativeReviews,
                                    String summary,
                                    String recommendations,
                                    String errorMessage,
                                    List<RatingDto> ratingDistribution,
                                    List<AspectDto> aspects) {

    public record RatingDto(int rating, int count) {

    }
    public record AspectDto(String name, String category,
                            int mentionCount, int positiveMentions,
                            int negativeMentions){
    }
}
