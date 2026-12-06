package com.autocare.booking;

import com.autocare.booking.dto.*;
import com.autocare.common.BookingStatus;

import java.time.LocalDate;
import java.util.List;

public interface BookingService {

    BookingResponse createPublicBooking(CreateBookingRequest request);

    BookingStatusResponse getPublicBookingStatus(String bookingReference);

    List<BookingStatusResponse> getPublicVehicleHistory(String vehicleNumber, String bookingReference);

    DashboardStatsResponse getDashboardStats();

    List<BookingResponse> listAdminBookings(
            String vehicleNumber,
            String bookingReference,
            LocalDate date,
            BookingStatus status,
            String sortBy,
            String sortDir
    );

    BookingResponse getAdminBookingById(Long id);

    List<BookingResponse> getAdminVehicleHistory(String vehicleNumber);

    BookingResponse confirmBooking(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse rejectBooking(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse receiveVehicle(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse startServicing(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse updateProgress(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse completeServicing(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse markReadyForDelivery(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse deliverVehicle(Long id, BookingActionRequest request, String adminUsername);

    BookingResponse cancelBooking(Long id, BookingActionRequest request, String adminUsername);
}
