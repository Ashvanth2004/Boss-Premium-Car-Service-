package com.autocare.vehicle;

import com.autocare.common.VehicleType;
import com.autocare.vehicle.dto.VehicleLookupResponse;
import com.autocare.vehicle.dto.VehicleResponse;

import java.util.List;

public interface VehicleService {

    VehicleLookupResponse lookupByNumber(String rawVehicleNumber);

    Vehicle getOrCreateVehicle(
            String rawVehicleNumber,
            VehicleType vehicleType,
            String brand,
            String model,
            Integer manufactureYear,
            String color,
            String customerName,
            String customerContact
    );

    VehicleResponse getByVehicleNumberAdmin(String rawVehicleNumber);

    List<VehicleResponse> listVehicles(String search);
}
