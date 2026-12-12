package com.aska.core.service;

import com.aska.core.dto.NotificationResponse;
import com.aska.core.model.Analysis;

import java.util.List;

public interface INotificationService {

    List<NotificationResponse> list(String email);

    long getUnreadCount(String email);

    void read(String email, Long notificationId);

    void readAll(String email);

    void create(Analysis analysis, String title, String message);
}
