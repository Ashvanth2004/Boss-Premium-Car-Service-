package com.autocare.booking;

import com.autocare.booking.dto.BookingResponse;
import com.autocare.booking.dto.BookingServiceItemResponse;
import com.autocare.booking.dto.BookingStatusResponse;
import com.autocare.history.dto.ServiceHistoryResponse;
import com.autocare.invoice.Invoice;
import com.autocare.mechanic.MechanicAssignment;
import com.autocare.mechanic.MechanicMapper;
import com.autocare.service.ServiceMapper;
import com.autocare.vehicle.VehicleMapper;

import java.util.List;

public final class BookingMapper {

    private BookingMapper() {
    }

    public static BookingResponse toResponse(
            ServiceBooking booking,
            MechanicAssignment activeMechanic,
            Invoice invoice,
            List<ServiceHistoryResponse> history
    ) {
        List<BookingServiceItemResponse> serviceResponses = booking.getBookingServices().stream()
                .map(bs -> new BookingServiceItemResponse(
                        bs.getService().getId(),
                        bs.getServiceNameSnapshot(),
                        bs.getUnitPrice(),
                        bs.getDurationMinutes()
                ))
                .toList();

        String slotWindow = booking.getBookingSlot() != null
                ? booking.getBookingSlot().getStartTime() + "–" + booking.getBookingSlot().getEndTime()
                : null;

        return new BookingResponse(
                booking.getId(),
                booking.getBookingReference(),
                VehicleMapper.toResponse(booking.getVehicle()),
                booking.getServiceCenter() != null ? ServiceMapper.toCenterResponse(booking.getServiceCenter()) : null,
                slotWindow,
                booking.getBookingDate(),
                booking.getExpectedDropoffAt(),
                booking.getExpectedPickupAt(),
                booking.getActualReceivedAt(),
                booking.getActualServiceStartAt(),
                booking.getActualServiceCompletionAt(),
                booking.getActualDeliveredAt(),
                booking.getStatus(),
                booking.getCustomerContact(),
                booking.getNotes(),
                booking.getProgressNotes(),
                booking.getRejectionReason(),
                booking.getVehicleConditionNotes(),
                booking.getSparePartsUsed(),
                booking.getLabourCharges(),
                booking.getPartsCharges(),
                booking.getAdditionalCharges(),
                booking.getEstimatedTotal(),
                booking.getConfirmedBy(),
                booking.getConfirmedAt(),
                booking.getReceivedBy(),
                booking.getStartedBy(),
                booking.getCompletedBy(),
                booking.getReadyForDeliveryBy(),
                booking.getReadyForDeliveryAt(),
                booking.getDeliveredBy(),
                serviceResponses,
                activeMechanic != null ? MechanicMapper.toAssignmentResponse(activeMechanic) : null,
                invoice != null ? invoice.getId() : null,
                invoice != null ? invoice.getInvoiceNumber() : null,
                invoice != null ? invoice.getTotalAmount() : null,
                invoice != null ? invoice.getPaymentStatus() : null,
                history,
                booking.getCreatedAt(),
                booking.getUpdatedAt()
        );
    }

    public static BookingStatusResponse toStatusResponse(
            ServiceBooking booking,
            MechanicAssignment activeMechanic,
            Invoice invoice,
            List<ServiceHistoryResponse> timeline
    ) {
        List<BookingServiceItemResponse> serviceResponses = booking.getBookingServices().stream()
                .map(bs -> new BookingServiceItemResponse(
                        bs.getService().getId(),
                        bs.getServiceNameSnapshot(),
                        bs.getUnitPrice(),
                        bs.getDurationMinutes()
                ))
                .toList();

        String slotWindow = booking.getBookingSlot() != null
                ? booking.getBookingSlot().getStartTime() + "–" + booking.getBookingSlot().getEndTime()
                : null;

        return new BookingStatusResponse(
                booking.getBookingReference(),
                booking.getVehicle().getVehicleNumber(),
                booking.getVehicle().getVehicleType(),
                booking.getVehicle().getBrand() + " " + booking.getVehicle().getModel(),
                booking.getServiceCenter() != null ? booking.getServiceCenter().getName() : null,
                slotWindow,
                booking.getBookingDate(),
                booking.getStatus(),
                booking.getExpectedDropoffAt(),
                booking.getExpectedPickupAt(),
                booking.getActualReceivedAt(),
                booking.getActualServiceStartAt(),
                booking.getActualServiceCompletionAt(),
                booking.getActualDeliveredAt(),
                activeMechanic != null ? activeMechanic.getMechanic().getFullName() : null,
                booking.getProgressNotes(),
                booking.getRejectionReason(),
                booking.getSparePartsUsed(),
                booking.getEstimatedTotal(),
                invoice != null ? invoice.getInvoiceNumber() : null,
                invoice != null ? invoice.getTotalAmount() : null,
                invoice != null ? invoice.getPaymentStatus() : null,
                serviceResponses,
                timeline
        );
    }
}
