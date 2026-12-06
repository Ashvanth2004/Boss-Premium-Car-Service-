package com.autocare.vehicle;

import com.autocare.common.VehicleNumberNormalizer;
import com.autocare.common.VehicleType;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.ResourceNotFoundException;
import com.autocare.vehicle.dto.VehicleLookupResponse;
import com.autocare.vehicle.dto.VehicleResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleServiceImpl implements VehicleService {

    private final VehicleRepository vehicleRepository;

    @Override
    @Transactional(readOnly = true)
    public VehicleLookupResponse lookupByNumber(String rawVehicleNumber) {
        String normalized = VehicleNumberNormalizer.normalize(rawVehicleNumber);
        return vehicleRepository.findByVehicleNumber(normalized)
                .map(v -> new VehicleLookupResponse(true, normalized, VehicleMapper.toPublicResponse(v)))
                .orElseGet(() -> new VehicleLookupResponse(false, normalized, null));
    }

    @Override
    @Transactional
    public Vehicle getOrCreateVehicle(
            String rawVehicleNumber,
            VehicleType vehicleType,
            String brand,
            String model,
            Integer manufactureYear,
            String color,
            String customerName,
            String customerContact
    ) {
        String normalized = VehicleNumberNormalizer.normalize(rawVehicleNumber);
        return vehicleRepository.findByVehicleNumber(normalized)
                .map(existing -> {
                    // Preserve existing vehicle identity; optionally update optional contact if provided
                    if (customerContact != null && !customerContact.isBlank()) {
                        existing.setCustomerContact(customerContact.trim());
                    }
                    if (customerName != null && !customerName.isBlank()) {
                        existing.setCustomerName(customerName.trim());
                    }
                    return vehicleRepository.save(existing);
                })
                .orElseGet(() -> {
                    if (vehicleType == null) {
                        throw new BusinessValidationException("Vehicle type (CAR or BIKE) is required for a new vehicle.");
                    }
                    if (brand == null || brand.isBlank()) {
                        throw new BusinessValidationException("Vehicle brand is required for a new vehicle.");
                    }
                    if (model == null || model.isBlank()) {
                        throw new BusinessValidationException("Vehicle model is required for a new vehicle.");
                    }
                    Vehicle vehicle = Vehicle.builder()
                            .vehicleNumber(normalized)
                            .vehicleType(vehicleType)
                            .brand(brand.trim())
                            .model(model.trim())
                            .manufactureYear(manufactureYear)
                            .color(color != null && !color.isBlank() ? color.trim() : null)
                            .customerName(customerName != null && !customerName.isBlank() ? customerName.trim() : null)
                            .customerContact(customerContact != null && !customerContact.isBlank() ? customerContact.trim() : null)
                            .build();
                    return vehicleRepository.save(vehicle);
                });
    }

    @Override
    @Transactional(readOnly = true)
    public VehicleResponse getByVehicleNumberAdmin(String rawVehicleNumber) {
        String normalized = VehicleNumberNormalizer.normalize(rawVehicleNumber);
        Vehicle vehicle = vehicleRepository.findByVehicleNumber(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + normalized));
        return VehicleMapper.toResponse(vehicle);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VehicleResponse> listVehicles(String search) {
        List<Vehicle> vehicles = (search == null || search.isBlank())
                ? vehicleRepository.findAll(Sort.by(Sort.Direction.DESC, "updatedAt"))
                : vehicleRepository.searchVehicles(search.trim());
        return vehicles.stream().map(VehicleMapper::toResponse).toList();
    }
}
