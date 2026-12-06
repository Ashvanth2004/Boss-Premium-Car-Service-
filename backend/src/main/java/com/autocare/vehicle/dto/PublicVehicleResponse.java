package com.autocare.vehicle.dto;

import com.autocare.common.VehicleType;

public record PublicVehicleResponse(
        Long id,
        String vehicleNumber,
        VehicleType vehicleType,
        String brand,
        String model,
        Integer manufactureYear,
        String color
) {
}
