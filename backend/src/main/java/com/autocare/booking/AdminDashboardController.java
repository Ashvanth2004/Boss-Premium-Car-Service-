package com.autocare.booking;

import com.autocare.booking.dto.DashboardStatsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final BookingService bookingService;

    @GetMapping
    public ResponseEntity<DashboardStatsResponse> getDashboard() {
        return ResponseEntity.ok(bookingService.getDashboardStats());
    }
}
