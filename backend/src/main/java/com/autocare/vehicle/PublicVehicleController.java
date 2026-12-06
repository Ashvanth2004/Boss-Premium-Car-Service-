package com.autocare.vehicle;

import com.autocare.booking.BookingService;
import com.autocare.booking.dto.BookingStatusResponse;
import com.autocare.vehicle.dto.VehicleLookupResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public/vehicles")
@RequiredArgsConstructor
public class PublicVehicleController {

    private final VehicleService vehicleService;
    private final BookingService bookingService;

    @GetMapping("/{vehicleNumber}")
    public ResponseEntity<VehicleLookupResponse> lookupVehicle(@PathVariable String vehicleNumber) {
        return ResponseEntity.ok(vehicleService.lookupByNumber(vehicleNumber));
    }

    @GetMapping("/{vehicleNumber}/history")
    public ResponseEntity<List<BookingStatusResponse>> getVehicleHistory(
            @PathVariable String vehicleNumber,
            @RequestParam(required = false) String bookingReference
    ) {
        return ResponseEntity.ok(bookingService.getPublicVehicleHistory(vehicleNumber, bookingReference));
    }
}
