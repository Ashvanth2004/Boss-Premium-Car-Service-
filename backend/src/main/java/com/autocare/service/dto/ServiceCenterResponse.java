package com.autocare.service.dto;

public record ServiceCenterResponse(
        Long id,
        String code,
        String name,
        String address,
        String city,
        String phone,
        String email,
        String openingTime,
        String closingTime,
        boolean active
) {
}
