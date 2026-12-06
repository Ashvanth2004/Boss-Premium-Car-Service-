package com.autocare.booking.dto;

import com.autocare.common.VehicleType;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CreateBookingRequest(
        @NotBlank(message = "Vehicle registration number is required.")
        @Size(max = 20, message = "Vehicle registration number cannot exceed 20 characters.")
        String vehicleNumber,

        VehicleType vehicleType,

        @Size(max = 60, message = "Brand cannot exceed 60 characters.")
        String brand,

        @Size(max = 80, message = "Model cannot exceed 80 characters.")
        String model,

        @Min(value = 1950, message = "Manufacture year must be >= 1950.")
        @Max(value = 2100, message = "Manufacture year must be <= 2100.")
        Integer manufactureYear,

        @Size(max = 40, message = "Color cannot exceed 40 characters.")
        String color,

        @Size(max = 100, message = "Customer name cannot exceed 100 characters.")
        String customerName,

        @Size(max = 20, message = "Customer contact cannot exceed 20 characters.")
        String customerContact,

        Long serviceCenterId,

        Long slotId,

        @NotEmpty(message = "At least one service must be selected.")
        List<Long> serviceIds,

        @NotNull(message = "Booking date is required.")
        LocalDate bookingDate,

        @NotNull(message = "Expected drop-off time is required.")
        LocalDateTime expectedDropoffAt,

        @NotNull(message = "Expected pickup time is required.")
        LocalDateTime expectedPickupAt,

        @Size(max = 2000, message = "Notes cannot exceed 2000 characters.")
        String notes
) {
}
