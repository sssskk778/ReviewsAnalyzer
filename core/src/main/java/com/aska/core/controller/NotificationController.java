package com.aska.core.controller;

import com.aska.core.dto.NotificationResponse;
import com.aska.core.service.impl.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public List<NotificationResponse> list(Principal principal){
        return notificationService.list(principal.getName());
    }

    @GetMapping("/unread-count")
    public long getUnreadCount(Principal principal){
        return notificationService.getUnreadCount(principal.getName());
    }

    @DeleteMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void read(Principal principal, @PathVariable Long notificationId){
        notificationService.read(principal.getName(), notificationId);
    }

    @DeleteMapping("/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void readAll(Principal principal){
        notificationService.readAll(principal.getName());
    }
}
