package com.autocare.booking;

import com.autocare.booking.dto.BookingActionRequest;
import com.autocare.booking.dto.BookingResponse;
import com.autocare.common.BookingStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/bookings")
@RequiredArgsConstructor
public class AdminBookingController {

    private final BookingService bookingService;

    @GetMapping
    public ResponseEntity<List<BookingResponse>> listBookings(
            @RequestParam(required = false) String vehicleNumber,
            @RequestParam(required = false) String bookingReference,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(required = false, defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false, defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(bookingService.listAdminBookings(vehicleNumber, bookingReference, date, status, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getBooking(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getAdminBookingById(id));
    }

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<BookingResponse> confirmBooking(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.confirmBooking(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<BookingResponse> rejectBooking(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.rejectBooking(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/receive")
    public ResponseEntity<BookingResponse> receiveVehicle(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.receiveVehicle(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/start")
    public ResponseEntity<BookingResponse> startServicing(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.startServicing(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<BookingResponse> updateProgress(
            @PathVariable Long id,
            @Valid @RequestBody BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.updateProgress(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<BookingResponse> completeServicing(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.completeServicing(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/ready-for-delivery")
    public ResponseEntity<BookingResponse> markReadyForDelivery(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.markReadyForDelivery(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/deliver")
    public ResponseEntity<BookingResponse> deliverVehicle(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.deliverVehicle(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) BookingActionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, request, authentication.getName()));
    }
}
