package com.autocare.history;

import com.autocare.booking.ServiceBooking;
import com.autocare.common.BookingStatus;
import com.autocare.history.dto.ServiceHistoryResponse;

import java.util.List;

public interface ServiceHistoryService {

    void recordStatusChange(
            ServiceBooking booking,
            BookingStatus previousStatus,
            BookingStatus newStatus,
            String changedBy,
            String remarks
    );

    List<ServiceHistoryResponse> getBookingHistory(Long bookingId);

    List<ServiceHistoryResponse> getVehicleTimeline(String rawVehicleNumber);

    List<ServiceHistoryResponse> getAllHistory();
}
