package com.autocare.common;

public enum ServiceVehicleType {
    CAR,
    BIKE,
    ALL;

    public boolean supports(VehicleType vehicleType) {
        return this == ALL || this.name().equals(vehicleType.name());
    }
}
