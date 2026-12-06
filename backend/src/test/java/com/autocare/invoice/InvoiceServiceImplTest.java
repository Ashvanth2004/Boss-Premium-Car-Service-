package com.autocare.invoice;

import com.autocare.booking.BookingServiceItem;
import com.autocare.booking.ServiceBooking;
import com.autocare.booking.ServiceBookingRepository;
import com.autocare.common.BookingStatus;
import com.autocare.common.PaymentMethod;
import com.autocare.common.PaymentStatus;
import com.autocare.common.VehicleType;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.DuplicateBookingException;
import com.autocare.history.ServiceHistoryService;
import com.autocare.invoice.dto.GenerateInvoiceRequest;
import com.autocare.invoice.dto.InvoiceResponse;
import com.autocare.invoice.dto.RecordPaymentRequest;
import com.autocare.notification.NotificationService;
import com.autocare.vehicle.Vehicle;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InvoiceServiceImplTest {

    @Mock private InvoiceRepository invoiceRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private ServiceBookingRepository bookingRepository;
    @Mock private ServiceHistoryService historyService;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private InvoiceServiceImpl invoiceService;

    @Test
    void generateInvoice_calculatesServicesLabourPartsTaxDiscountAndPdf() {
        Vehicle vehicle = Vehicle.builder().id(1L).vehicleNumber("MH12AB1234").vehicleType(VehicleType.CAR).brand("Honda").model("City").build();
        ServiceBooking booking = ServiceBooking.builder()
                .id(7L)
                .bookingReference("AC-20261206-111111")
                .vehicle(vehicle)
                .status(BookingStatus.COMPLETED)
                .bookingServices(List.of(
                        BookingServiceItem.builder().serviceNameSnapshot("Full Service").unitPrice(new BigDecimal("2000.00")).durationMinutes(120).build()
                ))
                .build();

        when(bookingRepository.findDetailedById(7L)).thenReturn(Optional.of(booking));
        when(invoiceRepository.existsByBookingId(7L)).thenReturn(false);
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> {
            Invoice i = inv.getArgument(0);
            i.setId(99L);
            return i;
        });

        InvoiceResponse response = invoiceService.generateInvoiceForBooking(
                7L,
                new GenerateInvoiceRequest(
                        new BigDecimal("18.00"),
                        new BigDecimal("200.00"),
                        new BigDecimal("500.00"),
                        new BigDecimal("300.00"),
                        BigDecimal.ZERO,
                        "Loyalty discount"
                ),
                "admin"
        );

        // Subtotal = 2000 + 500 + 300 = 2800; taxable = 2800 - 200 = 2600; tax = 468.00; total = 3068.00
        assertEquals(new BigDecimal("2800.00"), response.subtotal());
        assertEquals(new BigDecimal("200.00"), response.discountAmount());
        assertEquals(new BigDecimal("468.00"), response.taxAmount());
        assertEquals(new BigDecimal("3068.00"), response.totalAmount());
        assertEquals(PaymentStatus.UNPAID, response.paymentStatus());

        byte[] pdf = InvoicePdfGenerator.generate(response);
        String header = new String(pdf, 0, 8, StandardCharsets.US_ASCII);
        assertEquals("%PDF-1.4", header);
    }

    @Test
    void generateInvoice_rejectsIncompleteBooking() {
        Vehicle vehicle = Vehicle.builder().id(1L).vehicleNumber("MH12AB1234").vehicleType(VehicleType.CAR).brand("Honda").model("City").build();
        ServiceBooking booking = ServiceBooking.builder()
                .id(7L)
                .bookingReference("AC-20261206-111111")
                .vehicle(vehicle)
                .status(BookingStatus.IN_PROGRESS)
                .build();

        when(bookingRepository.findDetailedById(7L)).thenReturn(Optional.of(booking));
        when(invoiceRepository.existsByBookingId(7L)).thenReturn(false);

        assertThrows(BusinessValidationException.class,
                () -> invoiceService.generateInvoiceForBooking(7L, null, "admin"));
    }

    @Test
    void recordPayment_updatesStatusAndPreventsDuplicateTransactionReference() {
        Vehicle vehicle = Vehicle.builder().id(1L).vehicleNumber("MH12AB1234").vehicleType(VehicleType.CAR).brand("Honda").model("City").build();
        ServiceBooking booking = ServiceBooking.builder()
                .id(7L)
                .bookingReference("AC-20261206-111111")
                .vehicle(vehicle)
                .bookingServices(List.of())
                .build();

        Invoice invoice = Invoice.builder()
                .id(50L)
                .invoiceNumber("INV-20261206-1234")
                .booking(booking)
                .subtotal(new BigDecimal("1000.00"))
                .taxRate(new BigDecimal("18.00"))
                .taxAmount(new BigDecimal("180.00"))
                .discountAmount(BigDecimal.ZERO)
                .totalAmount(new BigDecimal("1180.00"))
                .paymentStatus(PaymentStatus.UNPAID)
                .build();

        when(invoiceRepository.findDetailedById(50L)).thenReturn(Optional.of(invoice));
        when(paymentRepository.existsByTransactionReference("UTR-999")).thenReturn(false);
        when(paymentRepository.sumSuccessfulPaymentsByInvoiceId(50L)).thenReturn(BigDecimal.ZERO);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.findByInvoiceIdOrderByPaidAtDesc(50L)).thenReturn(List.of());

        InvoiceResponse res = invoiceService.recordPayment(
                50L,
                new RecordPaymentRequest(new BigDecimal("500.00"), PaymentMethod.UPI, "UTR-999", "Advance"),
                "admin"
        );
        assertEquals(PaymentStatus.PARTIALLY_PAID, res.paymentStatus());

        when(paymentRepository.existsByTransactionReference("UTR-999")).thenReturn(true);
        assertThrows(DuplicateBookingException.class, () -> invoiceService.recordPayment(
                50L,
                new RecordPaymentRequest(new BigDecimal("500.00"), PaymentMethod.UPI, "UTR-999", "Duplicate"),
                "admin"
        ));
    }
}
