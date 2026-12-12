package com.aska.core.repository;

import com.aska.core.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserEmailAndIsReadFalseOrderByCreatedAtDesc(String email);

    long countByUserEmailAndIsReadFalse(String email);

    Optional<Notification> findByNotificationIdAndUserEmail(Long notificationId, String email);

    void deleteByUserEmailAndIsReadFalse(String email);
}
