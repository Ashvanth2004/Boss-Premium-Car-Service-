package com.autocare.vehicle;

import com.autocare.booking.BookingService;
import com.autocare.booking.dto.BookingResponse;
import com.autocare.vehicle.dto.VehicleResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/vehicles")
@RequiredArgsConstructor
public class AdminVehicleController {

    private final VehicleService vehicleService;
    private final BookingService bookingService;

    @GetMapping
    public ResponseEntity<List<VehicleResponse>> listVehicles(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(vehicleService.listVehicles(search));
    }

    @GetMapping("/{vehicleNumber}")
    public ResponseEntity<VehicleResponse> getVehicle(@PathVariable String vehicleNumber) {
        return ResponseEntity.ok(vehicleService.getByVehicleNumberAdmin(vehicleNumber));
    }

    @GetMapping("/{vehicleNumber}/history")
    public ResponseEntity<List<BookingResponse>> getVehicleHistory(@PathVariable String vehicleNumber) {
        return ResponseEntity.ok(bookingService.getAdminVehicleHistory(vehicleNumber));
    }
}
