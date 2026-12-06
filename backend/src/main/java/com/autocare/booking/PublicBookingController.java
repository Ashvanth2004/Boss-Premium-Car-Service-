package com.autocare.booking;

import com.autocare.booking.dto.BookingResponse;
import com.autocare.booking.dto.BookingStatusResponse;
import com.autocare.booking.dto.CreateBookingRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/bookings")
@RequiredArgsConstructor
public class PublicBookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createPublicBooking(request));
    }

    @GetMapping("/{bookingReference}/status")
    public ResponseEntity<BookingStatusResponse> getBookingStatus(@PathVariable String bookingReference) {
        return ResponseEntity.ok(bookingService.getPublicBookingStatus(bookingReference));
    }
}
