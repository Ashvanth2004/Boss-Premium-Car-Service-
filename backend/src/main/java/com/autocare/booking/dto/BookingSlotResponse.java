package com.autocare.booking.dto;

import java.time.LocalDate;

public record BookingSlotResponse(
        Long id,
        Long serviceCenterId,
        LocalDate slotDate,
        String startTime,
        String endTime,
        int maxCapacity,
        int bookedCount,
        int availableSpots,
        boolean available
) {
}
