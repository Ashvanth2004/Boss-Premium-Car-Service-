package com.autocare.history;

import com.autocare.history.dto.ServiceHistoryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/history")
@RequiredArgsConstructor
public class AdminHistoryController {

    private final ServiceHistoryService serviceHistoryService;

    @GetMapping
    public ResponseEntity<List<ServiceHistoryResponse>> listAllHistory() {
        return ResponseEntity.ok(serviceHistoryService.getAllHistory());
    }

    @GetMapping("/vehicles/{vehicleNumber}")
    public ResponseEntity<List<ServiceHistoryResponse>> getVehicleAuditTimeline(@PathVariable String vehicleNumber) {
        return ResponseEntity.ok(serviceHistoryService.getVehicleTimeline(vehicleNumber));
    }
}
