package com.autocare.service;

import com.autocare.common.ServiceVehicleType;
import com.autocare.common.VehicleType;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.ResourceNotFoundException;
import com.autocare.service.dto.ServiceCenterResponse;
import com.autocare.service.dto.ServiceRequest;
import com.autocare.service.dto.ServiceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ServiceCatalogServiceImpl implements ServiceCatalogService {

    private final ServiceRepository serviceRepository;
    private final ServiceCenterRepository serviceCenterRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ServiceResponse> listPublicServices(VehicleType vehicleType) {
        List<ServiceItem> items;
        if (vehicleType == null) {
            items = serviceRepository.findByActiveTrueOrderByNameAsc();
        } else {
            ServiceVehicleType specific = ServiceVehicleType.valueOf(vehicleType.name());
            items = serviceRepository.findByActiveTrueAndVehicleTypeInOrderByNameAsc(
                    List.of(specific, ServiceVehicleType.ALL)
            );
        }
        return items.stream().map(ServiceMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceCenterResponse> listPublicServiceCenters() {
        return serviceCenterRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(ServiceMapper::toCenterResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceResponse> listAllServices() {
        return serviceRepository.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .map(ServiceMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public ServiceResponse createService(ServiceRequest request) {
        String normalizedCode = request.code().trim().toUpperCase(Locale.ROOT);
        if (serviceRepository.existsByCodeIgnoreCase(normalizedCode)) {
            throw new BusinessValidationException("A service with code '" + normalizedCode + "' already exists.");
        }

        ServiceItem item = ServiceItem.builder()
                .code(normalizedCode)
                .name(request.name().trim())
                .description(request.description() != null ? request.description().trim() : null)
                .vehicleType(request.vehicleType())
                .basePrice(request.basePrice())
                .estimatedDurationMinutes(request.estimatedDurationMinutes())
                .active(request.active() == null || request.active())
                .build();

        return ServiceMapper.toResponse(serviceRepository.save(item));
    }

    @Override
    @Transactional
    public ServiceResponse updateService(Long id, ServiceRequest request) {
        ServiceItem item = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id: " + id));

        String normalizedCode = request.code().trim().toUpperCase(Locale.ROOT);
        serviceRepository.findByCodeIgnoreCase(normalizedCode)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BusinessValidationException("Another service already uses code '" + normalizedCode + "'.");
                });

        item.setCode(normalizedCode);
        item.setName(request.name().trim());
        item.setDescription(request.description() != null ? request.description().trim() : null);
        item.setVehicleType(request.vehicleType());
        item.setBasePrice(request.basePrice());
        item.setEstimatedDurationMinutes(request.estimatedDurationMinutes());
        if (request.active() != null) {
            item.setActive(request.active());
        }

        return ServiceMapper.toResponse(serviceRepository.save(item));
    }

    @Override
    @Transactional
    public void deleteService(Long id) {
        ServiceItem item = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id: " + id));
        // Soft-deactivate to preserve historical booking_services integrity
        item.setActive(false);
        serviceRepository.save(item);
    }
}
