package com.autocare.history.dto;

import com.autocare.common.BookingStatus;

import java.time.LocalDateTime;

public record ServiceHistoryResponse(
        Long id,
        Long bookingId,
        String bookingReference,
        String vehicleNumber,
        BookingStatus previousStatus,
        BookingStatus newStatus,
        String changedBy,
        LocalDateTime changedAt,
        String remarks
) {
}
