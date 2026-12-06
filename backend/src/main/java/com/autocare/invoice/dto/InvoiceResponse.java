package com.autocare.invoice.dto;

import com.autocare.common.PaymentStatus;
import com.autocare.common.VehicleType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record InvoiceResponse(
        Long id,
        String invoiceNumber,
        Long bookingId,
        String bookingReference,
        String vehicleNumber,
        VehicleType vehicleType,
        String vehicleBrandModel,
        String customerContact,
        BigDecimal servicesSubtotal,
        BigDecimal labourCharges,
        BigDecimal partsCharges,
        BigDecimal additionalCharges,
        BigDecimal subtotal,
        BigDecimal taxRate,
        BigDecimal taxAmount,
        BigDecimal discountAmount,
        BigDecimal totalAmount,
        BigDecimal paidAmount,
        BigDecimal balanceDue,
        PaymentStatus paymentStatus,
        LocalDateTime issuedAt,
        LocalDateTime dueAt,
        String notes,
        List<InvoiceLineItemResponse> lineItems,
        List<PaymentResponse> payments
) {
}
