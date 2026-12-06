package com.autocare.booking.dto;

import com.autocare.common.BookingStatus;
import com.autocare.common.PaymentStatus;
import com.autocare.history.dto.ServiceHistoryResponse;
import com.autocare.mechanic.dto.MechanicAssignmentResponse;
import com.autocare.service.dto.ServiceCenterResponse;
import com.autocare.vehicle.dto.VehicleResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record BookingResponse(
        Long id,
        String bookingReference,
        VehicleResponse vehicle,
        ServiceCenterResponse serviceCenter,
        String slotWindow,
        LocalDate bookingDate,
        LocalDateTime expectedDropoffAt,
        LocalDateTime expectedPickupAt,
        LocalDateTime actualReceivedAt,
        LocalDateTime actualServiceStartAt,
        LocalDateTime actualServiceCompletionAt,
        LocalDateTime actualDeliveredAt,
        BookingStatus status,
        String customerContact,
        String notes,
        String progressNotes,
        String rejectionReason,
        String vehicleConditionNotes,
        String sparePartsUsed,
        BigDecimal labourCharges,
        BigDecimal partsCharges,
        BigDecimal additionalCharges,
        BigDecimal estimatedTotal,
        String confirmedBy,
        LocalDateTime confirmedAt,
        String receivedBy,
        String startedBy,
        String completedBy,
        String readyForDeliveryBy,
        LocalDateTime readyForDeliveryAt,
        String deliveredBy,
        List<BookingServiceItemResponse> services,
        MechanicAssignmentResponse activeMechanic,
        Long invoiceId,
        String invoiceNumber,
        BigDecimal invoiceTotal,
        PaymentStatus invoicePaymentStatus,
        List<ServiceHistoryResponse> history,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
