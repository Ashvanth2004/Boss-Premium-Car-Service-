package com.autocare.booking.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record BookingActionRequest(
        @Size(max = 500, message = "Remarks cannot exceed 500 characters.")
        String remarks,

        LocalDateTime actualTimestamp,

        @Size(max = 500, message = "Vehicle condition notes cannot exceed 500 characters.")
        String vehicleConditionNotes,

        @Size(max = 2000, message = "Spare parts notes cannot exceed 2000 characters.")
        String sparePartsUsed,

        @DecimalMin(value = "0.00", message = "Labour charges cannot be negative.")
        BigDecimal labourCharges,

        @DecimalMin(value = "0.00", message = "Parts charges cannot be negative.")
        BigDecimal partsCharges,

        @DecimalMin(value = "0.00", message = "Additional charges cannot be negative.")
        BigDecimal additionalCharges
) {
    public BookingActionRequest(String remarks, LocalDateTime actualTimestamp) {
        this(remarks, actualTimestamp, null, null, null, null, null);
    }
}
