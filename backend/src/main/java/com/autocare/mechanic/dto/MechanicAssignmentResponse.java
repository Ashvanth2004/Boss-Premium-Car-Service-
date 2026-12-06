package com.autocare.mechanic.dto;

import java.time.LocalDateTime;

public record MechanicAssignmentResponse(
        Long id,
        Long bookingId,
        Long mechanicId,
        String employeeCode,
        String mechanicName,
        String specialization,
        String assignedByUsername,
        LocalDateTime assignedAt,
        String notes,
        boolean active
) {
}
