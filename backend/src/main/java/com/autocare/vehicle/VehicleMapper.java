package com.autocare.vehicle;

import com.autocare.vehicle.dto.PublicVehicleResponse;
import com.autocare.vehicle.dto.VehicleResponse;

public final class VehicleMapper {

    private VehicleMapper() {
    }

    public static VehicleResponse toResponse(Vehicle vehicle) {
        return new VehicleResponse(
                vehicle.getId(),
                vehicle.getVehicleNumber(),
                vehicle.getVehicleType(),
                vehicle.getBrand(),
                vehicle.getModel(),
                vehicle.getManufactureYear(),
                vehicle.getColor(),
                vehicle.getCustomerName(),
                vehicle.getCustomerContact(),
                vehicle.getCreatedAt(),
                vehicle.getUpdatedAt()
        );
    }

    /**
     * Public-safe projection that excludes customer PII (name/phone) to protect privacy.
     */
    public static PublicVehicleResponse toPublicResponse(Vehicle vehicle) {
        return new PublicVehicleResponse(
                vehicle.getId(),
                vehicle.getVehicleNumber(),
                vehicle.getVehicleType(),
                vehicle.getBrand(),
                vehicle.getModel(),
                vehicle.getManufactureYear(),
                vehicle.getColor()
        );
    }
}
