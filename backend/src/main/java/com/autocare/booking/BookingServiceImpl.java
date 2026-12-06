package com.autocare.booking;

import com.autocare.booking.dto.*;
import com.autocare.common.BookingStatus;
import com.autocare.common.PaymentStatus;
import com.autocare.common.VehicleNumberNormalizer;
import com.autocare.exception.*;
import com.autocare.history.ServiceHistoryService;
import com.autocare.history.dto.ServiceHistoryResponse;
import com.autocare.invoice.Invoice;
import com.autocare.invoice.InvoiceRepository;
import com.autocare.mechanic.MechanicAssignment;
import com.autocare.mechanic.MechanicAssignmentRepository;
import com.autocare.notification.NotificationService;
import com.autocare.service.ServiceCenter;
import com.autocare.service.ServiceCenterRepository;
import com.autocare.service.ServiceItem;
import com.autocare.service.ServiceRepository;
import com.autocare.vehicle.Vehicle;
import com.autocare.vehicle.VehicleRepository;
import com.autocare.vehicle.VehicleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private static final DateTimeFormatter REF_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final String REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom secureRandom = new SecureRandom();

    private final ServiceBookingRepository bookingRepository;
    private final VehicleService vehicleService;
    private final VehicleRepository vehicleRepository;
    private final CustomerRepository customerRepository;
    private final ServiceRepository serviceRepository;
    private final ServiceCenterRepository serviceCenterRepository;
    private final SlotService slotService;
    private final MechanicAssignmentRepository assignmentRepository;
    private final InvoiceRepository invoiceRepository;
    private final ServiceHistoryService historyService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public BookingResponse createPublicBooking(CreateBookingRequest request) {
        validateBookingTimings(request.bookingDate(), request.expectedDropoffAt(), request.expectedPickupAt());

        ServiceCenter serviceCenter = resolveServiceCenter(request.serviceCenterId());
        slotService.validateOperatingHours(serviceCenter, request.expectedDropoffAt(), request.expectedPickupAt());

        Vehicle vehicle = vehicleService.getOrCreateVehicle(
                request.vehicleNumber(),
                request.vehicleType(),
                request.brand(),
                request.model(),
                request.manufactureYear(),
                request.color(),
                request.customerName(),
                request.customerContact()
        );

        boolean overlap = bookingRepository.existsOverlappingActiveBooking(
                vehicle.getId(),
                BookingStatus.ACTIVE_STATUSES,
                request.expectedDropoffAt(),
                request.expectedPickupAt()
        );
        if (overlap) {
            throw new DuplicateBookingException(
                    "An active booking already exists for vehicle " + vehicle.getVehicleNumber()
                            + " during the selected drop-off and pickup time window."
            );
        }

        // Reserve slot with pessimistic locking; automatically rolled back if booking fails
        BookingSlot reservedSlot = slotService.reserveSlot(
                serviceCenter,
                request.bookingDate(),
                request.expectedDropoffAt(),
                request.slotId()
        );

        Set<Long> uniqueServiceIds = new LinkedHashSet<>(request.serviceIds());
        List<ServiceItem> selectedServices = serviceRepository.findAllById(uniqueServiceIds);
        if (selectedServices.size() != uniqueServiceIds.size()) {
            throw new BusinessValidationException("One or more selected services do not exist.");
        }

        BigDecimal estimatedTotal = BigDecimal.ZERO;
        for (ServiceItem item : selectedServices) {
            if (!item.isActive()) {
                throw new BusinessValidationException("Service '" + item.getName() + "' is currently unavailable.");
            }
            if (!item.getVehicleType().supports(vehicle.getVehicleType())) {
                throw new BusinessValidationException(
                        "Service '" + item.getName() + "' is not applicable to vehicle type " + vehicle.getVehicleType() + "."
                );
            }
            estimatedTotal = estimatedTotal.add(item.getBasePrice());
        }

        Customer customer = resolveOrCreateCustomer(request.customerName(), request.customerContact());
        String bookingRef = generateUniqueBookingReference();

        ServiceBooking booking = ServiceBooking.builder()
                .bookingReference(bookingRef)
                .vehicle(vehicle)
                .customer(customer)
                .serviceCenter(serviceCenter)
                .bookingSlot(reservedSlot)
                .bookingDate(request.bookingDate())
                .expectedDropoffAt(request.expectedDropoffAt())
                .expectedPickupAt(request.expectedPickupAt())
                .status(BookingStatus.PENDING)
                .customerContact(request.customerContact() != null && !request.customerContact().isBlank()
                        ? request.customerContact().trim()
                        : vehicle.getCustomerContact())
                .notes(request.notes() != null && !request.notes().isBlank() ? request.notes().trim() : null)
                .estimatedTotal(estimatedTotal)
                .build();

        for (ServiceItem item : selectedServices) {
            booking.addServiceItem(BookingServiceItem.builder()
                    .service(item)
                    .serviceNameSnapshot(item.getName())
                    .unitPrice(item.getBasePrice())
                    .durationMinutes(item.getEstimatedDurationMinutes())
                    .build());
        }

        ServiceBooking saved = bookingRepository.save(booking);

        historyService.recordStatusChange(
                saved,
                null,
                BookingStatus.PENDING,
                "CUSTOMER",
                "Service booking created for vehicle " + vehicle.getVehicleNumber()
        );

        notificationService.recordBookingNotification(
                saved,
                "Booking Received - " + saved.getBookingReference(),
                "Your service booking " + saved.getBookingReference() + " for vehicle "
                        + vehicle.getVehicleNumber() + " on " + saved.getBookingDate() + " has been received."
        );

        log.info("Created public booking {} for vehicle {}", saved.getBookingReference(), vehicle.getVehicleNumber());
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingStatusResponse getPublicBookingStatus(String bookingReference) {
        if (bookingReference == null || bookingReference.isBlank()) {
            throw new BusinessValidationException("Booking reference is required.");
        }
        ServiceBooking booking = bookingRepository.findDetailedByBookingReference(bookingReference.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found for reference: " + bookingReference));

        return toPublicStatusResponse(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingStatusResponse> getPublicVehicleHistory(String vehicleNumber, String bookingReference) {
        String normalized = VehicleNumberNormalizer.normalize(vehicleNumber);
        if (bookingReference == null || bookingReference.isBlank()) {
            throw new UnauthorizedException("A valid booking reference is required to view vehicle service history.");
        }
        boolean authorized = bookingRepository.existsByVehicleVehicleNumberAndBookingReferenceIgnoreCase(
                normalized, bookingReference.trim()
        );
        if (!authorized) {
            throw new UnauthorizedException("Booking reference does not match the specified vehicle.");
        }
        return bookingRepository.findHistoryByVehicleNumber(normalized).stream()
                .map(this::toPublicStatusResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        long totalVehicles = vehicleRepository.count();
        long totalBookings = bookingRepository.count();
        long todaysBookings = bookingRepository.countByBookingDate(today);
        long upcomingBookings = bookingRepository.countByBookingDateAfterAndStatusIn(today, BookingStatus.ACTIVE_STATUSES);
        long pending = bookingRepository.countByStatus(BookingStatus.PENDING);
        long confirmed = bookingRepository.countByStatus(BookingStatus.CONFIRMED);
        long received = bookingRepository.countByStatus(BookingStatus.VEHICLE_RECEIVED);
        long inProgress = bookingRepository.countByStatus(BookingStatus.IN_PROGRESS);
        long completed = bookingRepository.countByStatus(BookingStatus.COMPLETED);
        long readyForDelivery = bookingRepository.countByStatus(BookingStatus.READY_FOR_DELIVERY);
        long delivered = bookingRepository.countByStatus(BookingStatus.DELIVERED);
        long cancelled = bookingRepository.countByStatus(BookingStatus.CANCELLED);
        long rejected = bookingRepository.countByStatus(BookingStatus.REJECTED);
        long attention = bookingRepository.countByStatusIn(List.of(BookingStatus.PENDING, BookingStatus.READY_FOR_DELIVERY));
        BigDecimal paidRevenue = invoiceRepository.sumTotalByPaymentStatus(PaymentStatus.PAID);
        BigDecimal totalInvoiced = invoiceRepository.sumAllInvoicesTotal();

        return new DashboardStatsResponse(
                totalVehicles,
                totalBookings,
                todaysBookings,
                upcomingBookings,
                pending,
                confirmed,
                received,
                inProgress,
                completed,
                readyForDelivery,
                delivered,
                cancelled,
                rejected,
                attention,
                paidRevenue,
                totalInvoiced
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> listAdminBookings(
            String vehicleNumber,
            String bookingReference,
            LocalDate date,
            BookingStatus status,
            String sortBy,
            String sortDir
    ) {
        String plateFilter = (vehicleNumber != null && !vehicleNumber.isBlank())
                ? vehicleNumber.trim().replaceAll("[\\s-]+", "")
                : null;
        String refFilter = (bookingReference != null && !bookingReference.isBlank())
                ? bookingReference.trim()
                : null;

        List<BookingResponse> list = bookingRepository.findFilteredBookings(plateFilter, refFilter, date, status)
                .stream()
                .map(this::enrichBookingResponse)
                .toList();

        Comparator<BookingResponse> comparator = switch (sortBy != null ? sortBy : "createdAt") {
            case "bookingDate" -> Comparator.comparing(BookingResponse::bookingDate, Comparator.nullsLast(Comparator.naturalOrder()));
            case "status" -> Comparator.comparing(b -> b.status().name());
            case "estimatedTotal" -> Comparator.comparing(BookingResponse::estimatedTotal);
            default -> Comparator.comparing(BookingResponse::createdAt, Comparator.nullsLast(Comparator.naturalOrder()));
        };

        if (!"asc".equalsIgnoreCase(sortDir)) {
            comparator = comparator.reversed();
        }
        return list.stream().sorted(comparator).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getAdminBookingById(Long id) {
        return enrichBookingResponse(findBookingOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> getAdminVehicleHistory(String vehicleNumber) {
        String normalized = VehicleNumberNormalizer.normalize(vehicleNumber);
        if (!vehicleRepository.existsByVehicleNumber(normalized)) {
            throw new ResourceNotFoundException("Vehicle not found: " + normalized);
        }
        return bookingRepository.findHistoryByVehicleNumber(normalized).stream()
                .map(this::enrichBookingResponse)
                .toList();
    }

    @Override
    @Transactional
    public BookingResponse confirmBooking(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.CONFIRMED);
        slotService.verifySlotCapacityForConfirmation(booking.getBookingSlot());

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setConfirmedBy(adminUsername);
        booking.setConfirmedAt(LocalDateTime.now(ZoneOffset.UTC));
        ServiceBooking saved = bookingRepository.save(booking);

        String remarks = resolveRemarks(request, "Booking confirmed by admin.");
        historyService.recordStatusChange(saved, prev, BookingStatus.CONFIRMED, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Booking Confirmed - " + saved.getBookingReference(),
                "Your booking " + saved.getBookingReference() + " for " + saved.getVehicle().getVehicleNumber() + " is confirmed."
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse rejectBooking(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.REJECTED);

        if (request == null || request.remarks() == null || request.remarks().isBlank()) {
            throw new BusinessValidationException("A rejection reason is required.");
        }

        BookingStatus prev = booking.getStatus();
        String reason = request.remarks().trim();
        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(reason);
        ServiceBooking saved = bookingRepository.save(booking);

        slotService.releaseSlot(saved.getBookingSlot());

        historyService.recordStatusChange(saved, prev, BookingStatus.REJECTED, adminUsername, reason);
        notificationService.recordBookingNotification(
                saved,
                "Booking Rejected - " + saved.getBookingReference(),
                "Your booking " + saved.getBookingReference() + " was rejected. Reason: " + reason
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse receiveVehicle(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.VEHICLE_RECEIVED);

        BookingStatus prev = booking.getStatus();
        LocalDateTime actualTime = resolveTimestamp(request);
        booking.setStatus(BookingStatus.VEHICLE_RECEIVED);
        booking.setActualReceivedAt(actualTime);
        booking.setReceivedBy(adminUsername);
        if (request != null && request.vehicleConditionNotes() != null && !request.vehicleConditionNotes().isBlank()) {
            booking.setVehicleConditionNotes(request.vehicleConditionNotes().trim());
        }
        ServiceBooking saved = bookingRepository.save(booking);

        String remarks = resolveRemarks(request, "Vehicle received at service center.");
        historyService.recordStatusChange(saved, prev, BookingStatus.VEHICLE_RECEIVED, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Vehicle Received - " + saved.getBookingReference(),
                "Vehicle " + saved.getVehicle().getVehicleNumber() + " has been received for servicing."
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse startServicing(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.IN_PROGRESS);

        BookingStatus prev = booking.getStatus();
        LocalDateTime actualTime = resolveTimestamp(request);
        booking.setStatus(BookingStatus.IN_PROGRESS);
        booking.setActualServiceStartAt(actualTime);
        booking.setStartedBy(adminUsername);
        ServiceBooking saved = bookingRepository.save(booking);

        String remarks = resolveRemarks(request, "Vehicle servicing started.");
        historyService.recordStatusChange(saved, prev, BookingStatus.IN_PROGRESS, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Service Started - " + saved.getBookingReference(),
                "Servicing has started on your vehicle " + saved.getVehicle().getVehicleNumber() + "."
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse updateProgress(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new InvalidStatusTransitionException(
                    "Progress notes can only be updated while booking is IN_PROGRESS. Current status: " + booking.getStatus()
            );
        }
        String note = request != null && request.remarks() != null ? request.remarks().trim() : "";
        if (note.isBlank()) {
            throw new BusinessValidationException("Progress remarks are required.");
        }
        booking.setProgressNotes(note);
        if (request.sparePartsUsed() != null) {
            booking.setSparePartsUsed(request.sparePartsUsed().trim());
        }
        ServiceBooking saved = bookingRepository.save(booking);

        historyService.recordStatusChange(saved, BookingStatus.IN_PROGRESS, BookingStatus.IN_PROGRESS, adminUsername, "Progress update: " + note);
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse completeServicing(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.COMPLETED);

        BookingStatus prev = booking.getStatus();
        LocalDateTime actualTime = resolveTimestamp(request);
        booking.setStatus(BookingStatus.COMPLETED);
        booking.setActualServiceCompletionAt(actualTime);
        booking.setCompletedBy(adminUsername);

        if (request != null) {
            if (request.remarks() != null && !request.remarks().isBlank()) {
                booking.setProgressNotes(request.remarks().trim());
            }
            if (request.sparePartsUsed() != null && !request.sparePartsUsed().isBlank()) {
                booking.setSparePartsUsed(request.sparePartsUsed().trim());
            }
            if (request.labourCharges() != null) {
                booking.setLabourCharges(request.labourCharges());
            }
            if (request.partsCharges() != null) {
                booking.setPartsCharges(request.partsCharges());
            }
            if (request.additionalCharges() != null) {
                booking.setAdditionalCharges(request.additionalCharges());
            }
        }

        ServiceBooking saved = bookingRepository.save(booking);

        String remarks = resolveRemarks(request, "Vehicle servicing completed.");
        historyService.recordStatusChange(saved, prev, BookingStatus.COMPLETED, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Service Completed - " + saved.getBookingReference(),
                "Servicing is complete for vehicle " + saved.getVehicle().getVehicleNumber() + "."
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse markReadyForDelivery(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.READY_FOR_DELIVERY);

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.READY_FOR_DELIVERY);
        booking.setReadyForDeliveryBy(adminUsername);
        booking.setReadyForDeliveryAt(LocalDateTime.now(ZoneOffset.UTC));
        ServiceBooking saved = bookingRepository.save(booking);

        String remarks = resolveRemarks(request, "Vehicle ready for customer pickup.");
        historyService.recordStatusChange(saved, prev, BookingStatus.READY_FOR_DELIVERY, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Ready for Delivery - " + saved.getBookingReference(),
                "Your vehicle " + saved.getVehicle().getVehicleNumber() + " is ready for pickup."
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse deliverVehicle(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.DELIVERED);

        BookingStatus prev = booking.getStatus();
        LocalDateTime actualTime = resolveTimestamp(request);
        booking.setStatus(BookingStatus.DELIVERED);
        booking.setActualDeliveredAt(actualTime);
        booking.setDeliveredBy(adminUsername);
        ServiceBooking saved = bookingRepository.save(booking);

        String remarks = resolveRemarks(request, "Vehicle delivered to customer.");
        historyService.recordStatusChange(saved, prev, BookingStatus.DELIVERED, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Vehicle Delivered - " + saved.getBookingReference(),
                "Thank you! Vehicle " + saved.getVehicle().getVehicleNumber() + " has been delivered."
        );
        return enrichBookingResponse(saved);
    }

    @Override
    @Transactional
    public BookingResponse cancelBooking(Long id, BookingActionRequest request, String adminUsername) {
        ServiceBooking booking = findBookingOrThrow(id);
        validateTransition(booking, BookingStatus.CANCELLED);

        BookingStatus prev = booking.getStatus();
        booking.setStatus(BookingStatus.CANCELLED);
        ServiceBooking saved = bookingRepository.save(booking);

        slotService.releaseSlot(saved.getBookingSlot());

        String remarks = resolveRemarks(request, "Booking cancelled by admin.");
        historyService.recordStatusChange(saved, prev, BookingStatus.CANCELLED, adminUsername, remarks);
        notificationService.recordBookingNotification(
                saved,
                "Booking Cancelled - " + saved.getBookingReference(),
                "Booking " + saved.getBookingReference() + " has been cancelled."
        );
        return enrichBookingResponse(saved);
    }

    private ServiceBooking findBookingOrThrow(Long id) {
        return bookingRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    private void validateTransition(ServiceBooking booking, BookingStatus targetStatus) {
        if (!booking.getStatus().canTransitionTo(targetStatus)) {
            throw new InvalidStatusTransitionException(
                    "Invalid status transition from " + booking.getStatus() + " to " + targetStatus
                            + ". Allowed next statuses: " + booking.getStatus().allowedNextStatuses()
            );
        }
    }

    private void validateBookingTimings(LocalDate bookingDate, LocalDateTime dropoff, LocalDateTime pickup) {
        if (bookingDate.isBefore(LocalDate.now(ZoneOffset.UTC).minusDays(1))) {
            throw new BusinessValidationException("Booking date cannot be in the past.");
        }
        if (!pickup.isAfter(dropoff)) {
            throw new BusinessValidationException("Expected pickup time must be strictly after expected drop-off time.");
        }
    }

    private ServiceCenter resolveServiceCenter(Long serviceCenterId) {
        if (serviceCenterId != null) {
            return serviceCenterRepository.findById(serviceCenterId)
                    .filter(ServiceCenter::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Active service center not found with id: " + serviceCenterId));
        }
        return serviceCenterRepository.findByActiveTrueOrderByNameAsc().stream()
                .findFirst()
                .orElse(null);
    }

    private Customer resolveOrCreateCustomer(String customerName, String customerContact) {
        if ((customerName == null || customerName.isBlank()) && (customerContact == null || customerContact.isBlank())) {
            return null;
        }
        String phone = (customerContact != null && !customerContact.isBlank()) ? customerContact.trim() : null;
        if (phone != null) {
            Optional<Customer> existing = customerRepository.findFirstByPhone(phone);
            if (existing.isPresent()) {
                Customer c = existing.get();
                if (customerName != null && !customerName.isBlank()) {
                    c.setFullName(customerName.trim());
                    return customerRepository.save(c);
                }
                return c;
            }
        }
        return customerRepository.save(Customer.builder()
                .fullName(customerName != null && !customerName.isBlank() ? customerName.trim() : null)
                .phone(phone)
                .build());
    }

    private String generateUniqueBookingReference() {
        String datePart = LocalDate.now(ZoneOffset.UTC).format(REF_DATE_FORMAT);
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder suffix = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                suffix.append(REF_CHARS.charAt(secureRandom.nextInt(REF_CHARS.length())));
            }
            String ref = "AC-" + datePart + "-" + suffix;
            if (!bookingRepository.existsByBookingReference(ref)) {
                return ref;
            }
        }
        throw new IllegalStateException("Failed to generate a unique booking reference.");
    }

    private LocalDateTime resolveTimestamp(BookingActionRequest request) {
        return (request != null && request.actualTimestamp() != null)
                ? request.actualTimestamp()
                : LocalDateTime.now(ZoneOffset.UTC);
    }

    private String resolveRemarks(BookingActionRequest request, String defaultRemarks) {
        return (request != null && request.remarks() != null && !request.remarks().isBlank())
                ? request.remarks().trim()
                : defaultRemarks;
    }

    private BookingStatusResponse toPublicStatusResponse(ServiceBooking booking) {
        MechanicAssignment activeMechanic = assignmentRepository.findActiveByBookingId(booking.getId()).orElse(null);
        Invoice invoice = invoiceRepository.findByBookingId(booking.getId()).orElse(null);
        List<ServiceHistoryResponse> timeline = historyService.getBookingHistory(booking.getId());
        return BookingMapper.toStatusResponse(booking, activeMechanic, invoice, timeline);
    }

    private BookingResponse enrichBookingResponse(ServiceBooking booking) {
        MechanicAssignment activeMechanic = assignmentRepository.findActiveByBookingId(booking.getId()).orElse(null);
        Invoice invoice = invoiceRepository.findByBookingId(booking.getId()).orElse(null);
        List<ServiceHistoryResponse> history = historyService.getBookingHistory(booking.getId());
        return BookingMapper.toResponse(booking, activeMechanic, invoice, history);
    }
}
