package com.autocare.notification;

import com.autocare.booking.ServiceBooking;
import com.autocare.common.NotificationChannel;
import com.autocare.notification.dto.NotificationResponse;

import java.util.List;

public interface NotificationService {

    void recordBookingNotification(ServiceBooking booking, String subject, String message);

    void notify(ServiceBooking booking, String recipient, NotificationChannel channel, String subject, String message);

    List<NotificationResponse> getByBookingId(Long bookingId);
}
