package com.autocare.invoice;

import com.autocare.booking.BookingServiceItem;
import com.autocare.booking.ServiceBooking;
import com.autocare.invoice.dto.InvoiceLineItemResponse;
import com.autocare.invoice.dto.InvoiceResponse;
import com.autocare.invoice.dto.PaymentResponse;

import java.math.BigDecimal;
import java.util.List;

public final class InvoiceMapper {

    private InvoiceMapper() {
    }

    public static InvoiceResponse toResponse(Invoice invoice, List<Payment> payments) {
        ServiceBooking booking = invoice.getBooking();
        BigDecimal paidAmount = payments.stream()
                .filter(p -> "SUCCESS".equalsIgnoreCase(p.getStatus()))
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal balanceDue = invoice.getTotalAmount().subtract(paidAmount);
        if (balanceDue.compareTo(BigDecimal.ZERO) < 0) {
            balanceDue = BigDecimal.ZERO;
        }

        BigDecimal servicesSubtotal = booking.getBookingServices().stream()
                .map(BookingServiceItem::getUnitPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<InvoiceLineItemResponse> lineItems = booking.getBookingServices().stream()
                .map(bs -> new InvoiceLineItemResponse(
                        bs.getServiceNameSnapshot(),
                        bs.getUnitPrice(),
                        bs.getDurationMinutes()
                ))
                .toList();

        List<PaymentResponse> paymentResponses = payments.stream()
                .map(p -> new PaymentResponse(
                        p.getId(),
                        p.getPaymentReference(),
                        p.getTransactionReference(),
                        p.getAmount(),
                        p.getPaymentMethod(),
                        p.getStatus(),
                        p.getPaidAt(),
                        p.getRemarks()
                ))
                .toList();

        return new InvoiceResponse(
                invoice.getId(),
                invoice.getInvoiceNumber(),
                booking.getId(),
                booking.getBookingReference(),
                booking.getVehicle().getVehicleNumber(),
                booking.getVehicle().getVehicleType(),
                booking.getVehicle().getBrand() + " " + booking.getVehicle().getModel(),
                booking.getCustomerContact(),
                servicesSubtotal,
                invoice.getLabourCharges(),
                invoice.getPartsCharges(),
                invoice.getAdditionalCharges(),
                invoice.getSubtotal(),
                invoice.getTaxRate(),
                invoice.getTaxAmount(),
                invoice.getDiscountAmount(),
                invoice.getTotalAmount(),
                paidAmount,
                balanceDue,
                invoice.getPaymentStatus(),
                invoice.getIssuedAt(),
                invoice.getDueAt(),
                invoice.getNotes(),
                lineItems,
                paymentResponses
        );
    }
}
