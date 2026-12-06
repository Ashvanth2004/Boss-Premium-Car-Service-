package com.autocare.booking.dto;

import com.autocare.common.BookingStatus;
import com.autocare.common.PaymentStatus;
import com.autocare.common.VehicleType;
import com.autocare.history.dto.ServiceHistoryResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record BookingStatusResponse(
        String bookingReference,
        String vehicleNumber,
        VehicleType vehicleType,
        String vehicleBrandModel,
        String serviceCenterName,
        String slotWindow,
        LocalDate bookingDate,
        BookingStatus status,
        LocalDateTime expectedDropoffAt,
        LocalDateTime expectedPickupAt,
        LocalDateTime actualReceivedAt,
        LocalDateTime actualServiceStartAt,
        LocalDateTime actualServiceCompletionAt,
        LocalDateTime actualDeliveredAt,
        String assignedMechanicName,
        String progressNotes,
        String rejectionReason,
        String sparePartsUsed,
        BigDecimal estimatedTotal,
        String invoiceNumber,
        BigDecimal invoiceTotal,
        PaymentStatus paymentStatus,
        List<BookingServiceItemResponse> services,
        List<ServiceHistoryResponse> timeline
) {
}
