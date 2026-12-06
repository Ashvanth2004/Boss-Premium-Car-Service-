package com.autocare.invoice;

import com.autocare.booking.BookingServiceItem;
import com.autocare.booking.ServiceBooking;
import com.autocare.booking.ServiceBookingRepository;
import com.autocare.common.BookingStatus;
import com.autocare.common.PaymentStatus;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.DuplicateBookingException;
import com.autocare.exception.ResourceNotFoundException;
import com.autocare.history.ServiceHistoryService;
import com.autocare.invoice.dto.GenerateInvoiceRequest;
import com.autocare.invoice.dto.InvoiceResponse;
import com.autocare.invoice.dto.RecordPaymentRequest;
import com.autocare.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceServiceImpl implements InvoiceService {

    private static final BigDecimal DEFAULT_TAX_RATE = new BigDecimal("18.00");
    private static final DateTimeFormatter REF_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private final SecureRandom secureRandom = new SecureRandom();

    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final ServiceBookingRepository bookingRepository;
    private final ServiceHistoryService historyService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public InvoiceResponse generateInvoiceForBooking(Long bookingId, GenerateInvoiceRequest request, String adminUsername) {
        ServiceBooking booking = bookingRepository.findDetailedById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (invoiceRepository.existsByBookingId(bookingId)) {
            throw new BusinessValidationException("An invoice already exists for booking " + booking.getBookingReference());
        }

        if (booking.getStatus() != BookingStatus.COMPLETED
                && booking.getStatus() != BookingStatus.READY_FOR_DELIVERY
                && booking.getStatus() != BookingStatus.DELIVERED) {
            throw new BusinessValidationException(
                    "Invoice can only be generated after service completion (COMPLETED, READY_FOR_DELIVERY, or DELIVERED). Current status: "
                            + booking.getStatus()
            );
        }

        BigDecimal servicesTotal = booking.getBookingServices().stream()
                .map(BookingServiceItem::getUnitPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal labourCharges = resolveCharge(request != null ? request.labourCharges() : null, booking.getLabourCharges());
        BigDecimal partsCharges = resolveCharge(request != null ? request.partsCharges() : null, booking.getPartsCharges());
        BigDecimal additionalCharges = resolveCharge(request != null ? request.additionalCharges() : null, booking.getAdditionalCharges());

        BigDecimal subtotal = servicesTotal.add(labourCharges).add(partsCharges).add(additionalCharges);

        BigDecimal discount = request != null && request.discountAmount() != null
                ? request.discountAmount()
                : BigDecimal.ZERO;
        if (discount.compareTo(subtotal) > 0) {
            throw new BusinessValidationException("Discount amount cannot exceed subtotal (" + subtotal + ").");
        }

        BigDecimal taxRate = request != null && request.taxRate() != null
                ? request.taxRate()
                : DEFAULT_TAX_RATE;

        BigDecimal taxable = subtotal.subtract(discount);
        BigDecimal taxAmount = taxable.multiply(taxRate)
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = taxable.add(taxAmount);

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        Invoice invoice = Invoice.builder()
                .invoiceNumber(generateInvoiceNumber(now))
                .booking(booking)
                .labourCharges(labourCharges)
                .partsCharges(partsCharges)
                .additionalCharges(additionalCharges)
                .subtotal(subtotal)
                .taxRate(taxRate)
                .taxAmount(taxAmount)
                .discountAmount(discount)
                .totalAmount(totalAmount)
                .paymentStatus(PaymentStatus.UNPAID)
                .issuedAt(now)
                .dueAt(now.plusDays(7))
                .notes(request != null && request.notes() != null ? request.notes().trim() : null)
                .build();

        Invoice saved = invoiceRepository.save(invoice);

        historyService.recordStatusChange(
                booking,
                booking.getStatus(),
                booking.getStatus(),
                adminUsername,
                "Generated invoice " + saved.getInvoiceNumber() + " for total " + saved.getTotalAmount()
        );
        notificationService.notify(
                booking,
                booking.getCustomerContact() != null ? booking.getCustomerContact() : booking.getVehicle().getVehicleNumber(),
                com.autocare.common.NotificationChannel.SYSTEM,
                "Invoice Generated - " + saved.getInvoiceNumber(),
                "Invoice " + saved.getInvoiceNumber() + " generated for booking " + booking.getBookingReference()
                        + ". Total payable: " + saved.getTotalAmount()
        );

        return InvoiceMapper.toResponse(saved, List.of());
    }

    @Override
    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceById(Long invoiceId) {
        Invoice invoice = invoiceRepository.findDetailedById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with id: " + invoiceId));
        List<Payment> payments = paymentRepository.findByInvoiceIdOrderByPaidAtDesc(invoiceId);
        return InvoiceMapper.toResponse(invoice, payments);
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] generateInvoicePdf(Long invoiceId) {
        InvoiceResponse response = getInvoiceById(invoiceId);
        return InvoicePdfGenerator.generate(response);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InvoiceResponse> listInvoices() {
        return invoiceRepository.findAllDetailed().stream()
                .map(inv -> InvoiceMapper.toResponse(inv, paymentRepository.findByInvoiceIdOrderByPaidAtDesc(inv.getId())))
                .toList();
    }

    @Override
    @Transactional
    public InvoiceResponse recordPayment(Long invoiceId, RecordPaymentRequest request, String adminUsername) {
        Invoice invoice = invoiceRepository.findDetailedById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with id: " + invoiceId));

        if (invoice.getPaymentStatus() == PaymentStatus.PAID) {
            throw new BusinessValidationException("Invoice " + invoice.getInvoiceNumber() + " is already fully paid.");
        }

        String txRef = (request.transactionReference() != null && !request.transactionReference().isBlank())
                ? request.transactionReference().trim()
                : null;
        if (txRef != null && paymentRepository.existsByTransactionReference(txRef)) {
            throw new DuplicateBookingException("Duplicate payment detected for transaction reference: " + txRef);
        }

        BigDecimal alreadyPaid = paymentRepository.sumSuccessfulPaymentsByInvoiceId(invoiceId);
        BigDecimal remaining = invoice.getTotalAmount().subtract(alreadyPaid);
        if (request.amount().compareTo(remaining) > 0) {
            throw new BusinessValidationException("Payment amount exceeds remaining balance of " + remaining + ".");
        }

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        Payment payment = Payment.builder()
                .invoice(invoice)
                .paymentReference("PAY-" + now.format(REF_DATE_FORMAT) + "-" + randomSuffix())
                .transactionReference(txRef)
                .amount(request.amount())
                .paymentMethod(request.paymentMethod())
                .status("SUCCESS")
                .paidAt(now)
                .remarks(request.remarks() != null ? request.remarks().trim() : null)
                .build();
        paymentRepository.save(payment);

        BigDecimal totalPaid = alreadyPaid.add(request.amount());
        if (totalPaid.compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setPaymentStatus(PaymentStatus.PAID);
        } else if (totalPaid.compareTo(BigDecimal.ZERO) > 0) {
            invoice.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }
        invoiceRepository.save(invoice);

        historyService.recordStatusChange(
                invoice.getBooking(),
                invoice.getBooking().getStatus(),
                invoice.getBooking().getStatus(),
                adminUsername,
                "Recorded payment " + payment.getPaymentReference() + " (" + request.paymentMethod() + ") of " + request.amount()
        );

        List<Payment> payments = paymentRepository.findByInvoiceIdOrderByPaidAtDesc(invoiceId);
        return InvoiceMapper.toResponse(invoice, payments);
    }

    private BigDecimal resolveCharge(BigDecimal overrideValue, BigDecimal bookingValue) {
        if (overrideValue != null) return overrideValue;
        return bookingValue != null ? bookingValue : BigDecimal.ZERO;
    }

    private String generateInvoiceNumber(LocalDateTime now) {
        return "INV-" + now.format(REF_DATE_FORMAT) + "-" + randomSuffix();
    }

    private String randomSuffix() {
        int val = 1000 + secureRandom.nextInt(9000);
        return String.valueOf(val);
    }
}
