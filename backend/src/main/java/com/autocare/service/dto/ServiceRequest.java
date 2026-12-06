package com.autocare.service.dto;

import com.autocare.common.ServiceVehicleType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ServiceRequest(
        @NotBlank(message = "Service code is required.")
        @Size(max = 40, message = "Service code cannot exceed 40 characters.")
        String code,

        @NotBlank(message = "Service name is required.")
        @Size(max = 120, message = "Service name cannot exceed 120 characters.")
        String name,

        String description,

        @NotNull(message = "Vehicle type is required.")
        ServiceVehicleType vehicleType,

        @NotNull(message = "Base price is required.")
        @DecimalMin(value = "0.01", message = "Base price must be greater than zero.")
        BigDecimal basePrice,

        @NotNull(message = "Estimated duration is required.")
        @Min(value = 10, message = "Estimated duration must be at least 10 minutes.")
        @Max(value = 2880, message = "Estimated duration cannot exceed 2880 minutes.")
        Integer estimatedDurationMinutes,

        Boolean active
) {
}
