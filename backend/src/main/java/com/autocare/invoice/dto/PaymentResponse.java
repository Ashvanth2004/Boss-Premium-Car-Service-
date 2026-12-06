package com.autocare.invoice.dto;

import com.autocare.common.PaymentMethod;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        String paymentReference,
        String transactionReference,
        BigDecimal amount,
        PaymentMethod paymentMethod,
        String status,
        LocalDateTime paidAt,
        String remarks
) {
}
