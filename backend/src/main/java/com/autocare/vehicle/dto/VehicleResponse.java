package com.autocare.vehicle.dto;

import com.autocare.common.VehicleType;

import java.time.LocalDateTime;

public record VehicleResponse(
        Long id,
        String vehicleNumber,
        VehicleType vehicleType,
        String brand,
        String model,
        Integer manufactureYear,
        String color,
        String customerName,
        String customerContact,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
