package com.autocare.service;

import com.autocare.service.dto.ServiceCenterResponse;
import com.autocare.service.dto.ServiceResponse;

public final class ServiceMapper {

    private ServiceMapper() {
    }

    public static ServiceResponse toResponse(ServiceItem item) {
        return new ServiceResponse(
                item.getId(),
                item.getCode(),
                item.getName(),
                item.getDescription(),
                item.getVehicleType(),
                item.getBasePrice(),
                item.getEstimatedDurationMinutes(),
                item.isActive(),
                item.getCreatedAt(),
                item.getUpdatedAt()
        );
    }

    public static ServiceCenterResponse toCenterResponse(ServiceCenter center) {
        return new ServiceCenterResponse(
                center.getId(),
                center.getCode(),
                center.getName(),
                center.getAddress(),
                center.getCity(),
                center.getPhone(),
                center.getEmail(),
                center.getOpeningTime(),
                center.getClosingTime(),
                center.isActive()
        );
    }
}
