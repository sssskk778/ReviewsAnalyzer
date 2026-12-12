package com.aska.core.dto;

import com.aska.core.model.Notification;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id, Long analysisId,
        String title, String message,
        LocalDateTime createdAt
) {
    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getNotificationId(),
                notification.getAnalysis().getAnalysisId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getCreatedAt());
    }
}
