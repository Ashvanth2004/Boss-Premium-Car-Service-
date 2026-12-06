package com.autocare.booking;

import com.autocare.booking.dto.BookingSlotResponse;
import com.autocare.service.ServiceCenter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface SlotService {

    List<BookingSlotResponse> getAvailableSlots(Long serviceCenterId, LocalDate date);

    void validateOperatingHours(ServiceCenter center, LocalDateTime dropoff, LocalDateTime pickup);

    BookingSlot reserveSlot(ServiceCenter center, LocalDate bookingDate, LocalDateTime dropoff, Long requestedSlotId);

    void releaseSlot(BookingSlot slot);

    void verifySlotCapacityForConfirmation(BookingSlot slot);
}
