package com.autocare.service.dto;

import com.autocare.common.ServiceVehicleType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ServiceResponse(
        Long id,
        String code,
        String name,
        String description,
        ServiceVehicleType vehicleType,
        BigDecimal basePrice,
        Integer estimatedDurationMinutes,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
