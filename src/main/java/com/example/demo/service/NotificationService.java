package com.example.demo.service;

import com.example.demo.model.Notification;
import com.example.demo.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<Notification> getUserNotifications(String username) {
        return notificationRepository.findUserNotifications(username);
    }

    public long getUnreadCount(String username) {
        return notificationRepository.countUnreadByUsername(username);
    }

    public Notification createNotification(String title, String message, String targetUsername) {
        return notificationRepository.save(new Notification(title, message, targetUsername));
    }

    public Notification createGlobalNotification(String title, String message) {
        return notificationRepository.save(new Notification(title, message, null));
    }

    public void markAsRead(Long notificationId, String username) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        if (notif.getTargetUsername() != null && !notif.getTargetUsername().equals(username)) {
            throw new RuntimeException("Not authorized");
        }
        notif.setRead(true);
        notificationRepository.save(notif);
    }
}
