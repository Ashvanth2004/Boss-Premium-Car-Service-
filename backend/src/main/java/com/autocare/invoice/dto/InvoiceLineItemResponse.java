package com.autocare.invoice.dto;

import java.math.BigDecimal;

public record InvoiceLineItemResponse(
        String serviceName,
        BigDecimal unitPrice,
        Integer durationMinutes
) {
}
