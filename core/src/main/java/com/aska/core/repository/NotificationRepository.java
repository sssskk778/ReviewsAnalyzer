package com.aska.core.repository;

import com.aska.core.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserEmailAndIsReadFalseOrderByCreatedAtDesc(String email);

    Optional<Notification> findByNotificationIdAndUserEmail(Long notificationId, String email);

    @Modifying
    @Query("delete from Notification n where n.user.email = :email and n.isRead = false")
    void deleteByUserEmailAndIsReadFalse(@Param("email") String email);
}
