package com.autocare.invoice.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record GenerateInvoiceRequest(
        @DecimalMin(value = "0.00", message = "Tax rate cannot be negative.")
        @DecimalMax(value = "50.00", message = "Tax rate cannot exceed 50%.")
        BigDecimal taxRate,

        @DecimalMin(value = "0.00", message = "Discount amount cannot be negative.")
        BigDecimal discountAmount,

        @DecimalMin(value = "0.00", message = "Labour charges cannot be negative.")
        BigDecimal labourCharges,

        @DecimalMin(value = "0.00", message = "Parts charges cannot be negative.")
        BigDecimal partsCharges,

        @DecimalMin(value = "0.00", message = "Additional charges cannot be negative.")
        BigDecimal additionalCharges,

        @Size(max = 500, message = "Notes cannot exceed 500 characters.")
        String notes
) {
}
