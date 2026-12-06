package com.autocare.booking.dto;

import java.math.BigDecimal;

public record BookingServiceItemResponse(
        Long serviceId,
        String serviceName,
        BigDecimal unitPrice,
        Integer durationMinutes
) {
}
