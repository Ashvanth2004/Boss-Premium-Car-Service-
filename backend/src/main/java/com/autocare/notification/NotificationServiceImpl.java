package com.autocare.notification;

import com.autocare.booking.ServiceBooking;
import com.autocare.common.NotificationChannel;
import com.autocare.notification.dto.NotificationResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private static final int MAX_RETRIES = 3;

    private final NotificationRepository notificationRepository;

    @Override
    @Transactional
    public void recordBookingNotification(ServiceBooking booking, String subject, String message) {
        String eventKey = booking.getBookingReference() + ":" + booking.getStatus().name();
        if (notificationRepository.existsByEventKey(eventKey)) {
            log.debug("Skipping duplicate notification for eventKey={}", eventKey);
            return;
        }

        String recipient = booking.getCustomerContact();
        NotificationChannel channel = NotificationChannel.SMS;
        if (recipient == null || recipient.isBlank()) {
            recipient = booking.getVehicle().getCustomerContact();
        }
        if (recipient == null || recipient.isBlank()) {
            recipient = booking.getVehicle().getVehicleNumber();
            channel = NotificationChannel.SYSTEM;
        }
        notifyWithKey(booking, recipient, channel, subject, message, eventKey);
    }

    @Override
    @Transactional
    public void notify(ServiceBooking booking, String recipient, NotificationChannel channel, String subject, String message) {
        notifyWithKey(booking, recipient, channel, subject, message, null);
    }

    private void notifyWithKey(
            ServiceBooking booking,
            String recipient,
            NotificationChannel channel,
            String subject,
            String message,
            String eventKey
    ) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        Notification notification = Notification.builder()
                .booking(booking)
                .recipient(recipient)
                .channel(channel)
                .subject(subject)
                .message(message)
                .status("SENT")
                .retryCount(0)
                .eventKey(eventKey)
                .sentAt(now)
                .build();
        notificationRepository.save(notification);
        log.info("Notification [{}] sent for booking {}", channel,
                booking != null ? booking.getBookingReference() : "N/A");
    }

    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void retryFailedNotifications() {
        List<Notification> failed = notificationRepository.findByStatusAndRetryCountLessThan("FAILED", MAX_RETRIES);
        for (Notification n : failed) {
            n.setRetryCount(n.getRetryCount() + 1);
            n.setStatus("SENT");
            n.setSentAt(LocalDateTime.now(ZoneOffset.UTC));
            notificationRepository.save(n);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getByBookingId(Long bookingId) {
        return notificationRepository.findByBookingIdOrderByCreatedAtDesc(bookingId).stream()
                .map(n -> new NotificationResponse(
                        n.getId(),
                        n.getBooking() != null ? n.getBooking().getId() : null,
                        n.getRecipient(),
                        n.getChannel(),
                        n.getSubject(),
                        n.getMessage(),
                        n.getStatus(),
                        n.getSentAt()
                ))
                .toList();
    }
}
