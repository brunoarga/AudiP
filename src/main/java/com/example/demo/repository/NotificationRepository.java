package com.example.demo.repository;

import com.example.demo.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.Query;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @Query("SELECT n FROM Notification n WHERE n.targetUsername = ?1 OR n.targetUsername IS NULL ORDER BY n.createdAt DESC")
    List<Notification> findUserNotifications(String username);

    @Query("SELECT COUNT(n) FROM Notification n WHERE (n.targetUsername = ?1 OR n.targetUsername IS NULL) AND n.read = false")
    long countUnreadByUsername(String username);
}
