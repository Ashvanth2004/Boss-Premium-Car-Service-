package com.autocare.vehicle.dto;

public record VehicleLookupResponse(
        boolean exists,
        String vehicleNumber,
        PublicVehicleResponse vehicle
) {
}
