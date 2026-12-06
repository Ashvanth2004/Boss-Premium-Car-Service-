package com.autocare.booking;

import com.autocare.booking.dto.BookingSlotResponse;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.DuplicateBookingException;
import com.autocare.exception.ResourceNotFoundException;
import com.autocare.service.ServiceCenter;
import com.autocare.service.ServiceCenterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SlotServiceImpl implements SlotService {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final BookingSlotRepository slotRepository;
    private final ServiceCenterRepository serviceCenterRepository;

    @Value("${autocare.slots.default-capacity:3}")
    private int defaultCapacity;

    @Override
    @Transactional
    public List<BookingSlotResponse> getAvailableSlots(Long serviceCenterId, LocalDate date) {
        if (date == null) {
            throw new BusinessValidationException("Date is required to check slot availability.");
        }
        ServiceCenter center = resolveCenter(serviceCenterId);
        List<BookingSlot> existing = slotRepository.findByServiceCenterIdAndSlotDateOrderByStartTimeAsc(center.getId(), date);
        if (existing.isEmpty()) {
            existing = initializeDailySlots(center, date);
        }
        return existing.stream()
                .map(s -> new BookingSlotResponse(
                        s.getId(),
                        center.getId(),
                        s.getSlotDate(),
                        s.getStartTime(),
                        s.getEndTime(),
                        s.getMaxCapacity(),
                        s.getBookedCount(),
                        s.availableSpots(),
                        s.isActive() && s.availableSpots() > 0
                ))
                .toList();
    }

    @Override
    public void validateOperatingHours(ServiceCenter center, LocalDateTime dropoff, LocalDateTime pickup) {
        if (center == null) return;
        LocalTime open = LocalTime.parse(center.getOpeningTime(), TIME_FMT);
        LocalTime close = LocalTime.parse(center.getClosingTime(), TIME_FMT);
        LocalTime dropTime = dropoff.toLocalTime();
        LocalTime pickTime = pickup.toLocalTime();

        if (dropTime.isBefore(open) || pickTime.isAfter(close)) {
            throw new BusinessValidationException(
                    "Booking timings must fall within " + center.getName()
                            + " operating hours (" + center.getOpeningTime() + " to " + center.getClosingTime() + ")."
            );
        }
    }

    @Override
    @Transactional
    public BookingSlot reserveSlot(ServiceCenter center, LocalDate bookingDate, LocalDateTime dropoff, Long requestedSlotId) {
        if (center == null) return null;

        BookingSlot slot;
        if (requestedSlotId != null) {
            slot = slotRepository.findByIdForUpdate(requestedSlotId)
                    .orElseThrow(() -> new ResourceNotFoundException("Selected booking slot not found."));
            if (!slot.getServiceCenter().getId().equals(center.getId()) || !slot.getSlotDate().equals(bookingDate)) {
                throw new BusinessValidationException("Selected slot does not match the chosen service center or date.");
            }
        } else {
            String[] window = resolveWindowForTime(center, dropoff.toLocalTime());
            slot = slotRepository.findForUpdate(center.getId(), bookingDate, window[0], window[1])
                    .orElseGet(() -> slotRepository.save(BookingSlot.builder()
                            .serviceCenter(center)
                            .slotDate(bookingDate)
                            .startTime(window[0])
                            .endTime(window[1])
                            .maxCapacity(defaultCapacity)
                            .bookedCount(0)
                            .active(true)
                            .build()));
        }

        if (!slot.isActive() || slot.getBookedCount() >= slot.getMaxCapacity()) {
            throw new DuplicateBookingException(
                    "Selected time slot (" + slot.getStartTime() + "–" + slot.getEndTime()
                            + ") has reached maximum capacity. Please select another slot."
            );
        }

        slot.setBookedCount(slot.getBookedCount() + 1);
        return slotRepository.save(slot);
    }

    @Override
    @Transactional
    public void releaseSlot(BookingSlot slot) {
        if (slot == null || slot.getId() == null) return;
        slotRepository.findByIdForUpdate(slot.getId()).ifPresent(locked -> {
            if (locked.getBookedCount() > 0) {
                locked.setBookedCount(locked.getBookedCount() - 1);
                slotRepository.save(locked);
            }
        });
    }

    @Override
    public void verifySlotCapacityForConfirmation(BookingSlot slot) {
        if (slot == null) return;
        if (!slot.isActive() || slot.getBookedCount() > slot.getMaxCapacity()) {
            throw new DuplicateBookingException("The reserved slot is no longer available or exceeds capacity.");
        }
    }

    private ServiceCenter resolveCenter(Long serviceCenterId) {
        if (serviceCenterId != null) {
            return serviceCenterRepository.findById(serviceCenterId)
                    .filter(ServiceCenter::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Active service center not found."));
        }
        return serviceCenterRepository.findByActiveTrueOrderByNameAsc().stream()
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("No active service centers configured."));
    }

    private List<BookingSlot> initializeDailySlots(ServiceCenter center, LocalDate date) {
        LocalTime open = LocalTime.parse(center.getOpeningTime(), TIME_FMT);
        LocalTime close = LocalTime.parse(center.getClosingTime(), TIME_FMT);
        List<BookingSlot> created = new ArrayList<>();

        LocalTime cursor = open;
        while (cursor.isBefore(close)) {
            LocalTime next = cursor.plusHours(3);
            if (next.isAfter(close)) {
                next = close;
            }
            String s = cursor.format(TIME_FMT);
            String e = next.format(TIME_FMT);
            BookingSlot slot = slotRepository.findForUpdate(center.getId(), date, s, e)
                    .orElseGet(() -> slotRepository.save(BookingSlot.builder()
                            .serviceCenter(center)
                            .slotDate(date)
                            .startTime(s)
                            .endTime(e)
                            .maxCapacity(defaultCapacity)
                            .bookedCount(0)
                            .active(true)
                            .build()));
            created.add(slot);
            cursor = next;
        }
        return created;
    }

    private String[] resolveWindowForTime(ServiceCenter center, LocalTime time) {
        LocalTime open = LocalTime.parse(center.getOpeningTime(), TIME_FMT);
        LocalTime close = LocalTime.parse(center.getClosingTime(), TIME_FMT);
        LocalTime cursor = open;
        while (cursor.isBefore(close)) {
            LocalTime next = cursor.plusHours(3);
            if (next.isAfter(close)) {
                next = close;
            }
            if (!time.isBefore(cursor) && time.isBefore(next)) {
                return new String[]{cursor.format(TIME_FMT), next.format(TIME_FMT)};
            }
            cursor = next;
        }
        return new String[]{open.format(TIME_FMT), close.format(TIME_FMT)};
    }
}
