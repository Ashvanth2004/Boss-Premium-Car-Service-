package com.autocare.mechanic;

import com.autocare.mechanic.dto.MechanicAssignmentRequest;
import com.autocare.mechanic.dto.MechanicAssignmentResponse;
import com.autocare.mechanic.dto.MechanicRequest;
import com.autocare.mechanic.dto.MechanicResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminMechanicController {

    private final MechanicService mechanicService;

    @PostMapping("/mechanics")
    public ResponseEntity<MechanicResponse> createMechanic(@Valid @RequestBody MechanicRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mechanicService.createMechanic(request));
    }

    @GetMapping("/mechanics")
    public ResponseEntity<List<MechanicResponse>> listMechanics() {
        return ResponseEntity.ok(mechanicService.listMechanics());
    }

    @PutMapping("/mechanics/{id}")
    public ResponseEntity<MechanicResponse> updateMechanic(
            @PathVariable Long id,
            @Valid @RequestBody MechanicRequest request
    ) {
        return ResponseEntity.ok(mechanicService.updateMechanic(id, request));
    }

    @PostMapping("/bookings/{id}/assign-mechanic")
    public ResponseEntity<MechanicAssignmentResponse> assignMechanic(
            @PathVariable Long id,
            @Valid @RequestBody MechanicAssignmentRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mechanicService.assignMechanicToBooking(id, request, authentication.getName()));
    }
}
