package com.autocare.history;

import com.autocare.booking.ServiceBooking;
import com.autocare.common.BookingStatus;
import com.autocare.common.VehicleNumberNormalizer;
import com.autocare.history.dto.ServiceHistoryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceHistoryServiceImpl implements ServiceHistoryService {

    private final ServiceHistoryRepository serviceHistoryRepository;
    private final BookingStatusHistoryRepository bookingStatusHistoryRepository;

    @Override
    @Transactional
    public void recordStatusChange(
            ServiceBooking booking,
            BookingStatus previousStatus,
            BookingStatus newStatus,
            String changedBy,
            String remarks
    ) {
        String actor = (changedBy != null && !changedBy.isBlank()) ? changedBy : "SYSTEM";
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);

        BookingStatusHistory statusEntry = BookingStatusHistory.builder()
                .booking(booking)
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .changedBy(actor)
                .changedAt(now)
                .remarks(remarks)
                .build();
        bookingStatusHistoryRepository.save(statusEntry);

        ServiceHistory entry = ServiceHistory.builder()
                .booking(booking)
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .changedBy(actor)
                .changedAt(now)
                .remarks(remarks)
                .build();
        serviceHistoryRepository.save(entry);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceHistoryResponse> getBookingHistory(Long bookingId) {
        return serviceHistoryRepository.findByBookingIdOrderByChangedAtAsc(bookingId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceHistoryResponse> getVehicleTimeline(String rawVehicleNumber) {
        String normalized = VehicleNumberNormalizer.normalize(rawVehicleNumber);
        return serviceHistoryRepository.findByVehicleNumberOrderByChangedAtDesc(normalized).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceHistoryResponse> getAllHistory() {
        return serviceHistoryRepository.findAllWithBookingAndVehicle().stream()
                .map(this::toResponse)
                .toList();
    }

    private ServiceHistoryResponse toResponse(ServiceHistory history) {
        ServiceBooking booking = history.getBooking();
        return new ServiceHistoryResponse(
                history.getId(),
                booking.getId(),
                booking.getBookingReference(),
                booking.getVehicle().getVehicleNumber(),
                history.getPreviousStatus(),
                history.getNewStatus(),
                history.getChangedBy(),
                history.getChangedAt(),
                history.getRemarks()
        );
    }
}
