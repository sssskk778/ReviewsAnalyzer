package com.aska.core.service.impl;

import com.aska.core.dto.NotificationResponse;
import com.aska.core.exception.BadRequestException;
import com.aska.core.model.Analysis;
import com.aska.core.model.Notification;
import com.aska.core.repository.NotificationRepository;
import com.aska.core.service.INotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
@Service
@RequiredArgsConstructor
public class NotificationService implements INotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    public List<NotificationResponse> list(String email) {
        return notificationRepository.findByUserEmailAndIsReadFalseOrderByCreatedAtDesc(email)
                .stream().map(NotificationResponse::from).toList();
    }

    @Override
    public long getUnreadCount(String email) {
        return notificationRepository.countByUserEmailAndIsReadFalse(email);
    }

    @Override
    public void read(String email, Long notificationId) {
        Notification notification = notificationRepository.findByNotificationIdAndUserEmail(notificationId, email)
                .orElseThrow(() -> new BadRequestException("Уведомление не найдено"));
        notificationRepository.delete(notification);
    }

    @Override
    public void readAll(String email) {
        notificationRepository.deleteByUserEmailAndIsReadFalse(email);
    }

    @Transactional
    @Override
    public void create(Analysis analysis, String title, String message) {
        Notification notification = new Notification();
        notification.setAnalysis(analysis);
        notification.setUser(analysis.getProject().getUser());
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        notificationRepository.save(notification);
    }
}
