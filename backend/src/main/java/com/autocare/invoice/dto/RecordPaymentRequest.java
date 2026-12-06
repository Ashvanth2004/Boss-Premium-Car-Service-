package com.autocare.invoice.dto;

import com.autocare.common.PaymentMethod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record RecordPaymentRequest(
        @NotNull(message = "Payment amount is required.")
        @DecimalMin(value = "0.01", message = "Payment amount must be greater than zero.")
        BigDecimal amount,

        @NotNull(message = "Payment method is required.")
        PaymentMethod paymentMethod,

        @Size(max = 80, message = "Transaction reference cannot exceed 80 characters.")
        String transactionReference,

        @Size(max = 255, message = "Remarks cannot exceed 255 characters.")
        String remarks
) {
}
