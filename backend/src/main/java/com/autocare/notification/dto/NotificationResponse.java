package com.autocare.notification.dto;

import com.autocare.common.NotificationChannel;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        Long bookingId,
        String recipient,
        NotificationChannel channel,
        String subject,
        String message,
        String status,
        LocalDateTime sentAt
) {
}
