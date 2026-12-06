package com.autocare.notification;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByBookingIdOrderByCreatedAtDesc(Long bookingId);

    boolean existsByEventKey(String eventKey);

    List<Notification> findByStatusAndRetryCountLessThan(String status, int maxRetries);
}
