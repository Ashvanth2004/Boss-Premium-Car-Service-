package com.autocare.mechanic.dto;

import java.time.LocalDateTime;

public record MechanicResponse(
        Long id,
        String employeeCode,
        String fullName,
        String phone,
        String email,
        String specialization,
        Long serviceCenterId,
        String serviceCenterName,
        boolean available,
        boolean active,
        long activeTaskCount,
        long completedTaskCount,
        LocalDateTime createdAt
) {
}
