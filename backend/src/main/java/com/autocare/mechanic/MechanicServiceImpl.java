package com.autocare.mechanic;

import com.autocare.admin.Admin;
import com.autocare.admin.AdminRepository;
import com.autocare.booking.ServiceBooking;
import com.autocare.booking.ServiceBookingRepository;
import com.autocare.common.BookingStatus;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.DuplicateBookingException;
import com.autocare.exception.ResourceNotFoundException;
import com.autocare.history.ServiceHistoryService;
import com.autocare.mechanic.dto.MechanicAssignmentRequest;
import com.autocare.mechanic.dto.MechanicAssignmentResponse;
import com.autocare.mechanic.dto.MechanicRequest;
import com.autocare.mechanic.dto.MechanicResponse;
import com.autocare.service.ServiceCenter;
import com.autocare.service.ServiceCenterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class MechanicServiceImpl implements MechanicService {

    private static final Set<BookingStatus> BUSY_STATUSES = EnumSet.of(
            BookingStatus.CONFIRMED, BookingStatus.VEHICLE_RECEIVED, BookingStatus.IN_PROGRESS
    );
    private static final Set<BookingStatus> COMPLETED_STATUSES = EnumSet.of(
            BookingStatus.COMPLETED, BookingStatus.READY_FOR_DELIVERY, BookingStatus.DELIVERED
    );

    private final MechanicRepository mechanicRepository;
    private final MechanicAssignmentRepository assignmentRepository;
    private final ServiceBookingRepository bookingRepository;
    private final ServiceCenterRepository serviceCenterRepository;
    private final AdminRepository adminRepository;
    private final ServiceHistoryService historyService;

    @Override
    @Transactional
    public MechanicResponse createMechanic(MechanicRequest request) {
        String code = request.employeeCode().trim().toUpperCase(Locale.ROOT);
        if (mechanicRepository.existsByEmployeeCodeIgnoreCase(code)) {
            throw new BusinessValidationException("Mechanic with employee code '" + code + "' already exists.");
        }

        ServiceCenter center = null;
        if (request.serviceCenterId() != null) {
            center = serviceCenterRepository.findById(request.serviceCenterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Service center not found."));
        }

        Mechanic mechanic = Mechanic.builder()
                .employeeCode(code)
                .fullName(request.fullName().trim())
                .phone(request.phone().trim())
                .email(request.email() != null && !request.email().isBlank() ? request.email().trim() : null)
                .specialization(request.specialization().trim())
                .serviceCenter(center)
                .available(request.available() == null || request.available())
                .active(request.active() == null || request.active())
                .build();

        Mechanic saved = mechanicRepository.save(mechanic);
        return MechanicMapper.toResponse(saved, 0, 0);
    }

    @Override
    @Transactional
    public MechanicResponse updateMechanic(Long id, MechanicRequest request) {
        Mechanic mechanic = mechanicRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic not found with id: " + id));

        ServiceCenter center = null;
        if (request.serviceCenterId() != null) {
            center = serviceCenterRepository.findById(request.serviceCenterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Service center not found."));
        }

        mechanic.setFullName(request.fullName().trim());
        mechanic.setPhone(request.phone().trim());
        mechanic.setEmail(request.email() != null && !request.email().isBlank() ? request.email().trim() : null);
        mechanic.setSpecialization(request.specialization().trim());
        mechanic.setServiceCenter(center);
        if (request.available() != null) {
            mechanic.setAvailable(request.available());
        }
        if (request.active() != null) {
            mechanic.setActive(request.active());
        }

        Mechanic saved = mechanicRepository.save(mechanic);
        return enrichResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MechanicResponse> listMechanics() {
        return mechanicRepository.findAll(Sort.by(Sort.Direction.ASC, "fullName")).stream()
                .map(this::enrichResponse)
                .toList();
    }

    @Override
    @Transactional
    public MechanicAssignmentResponse assignMechanicToBooking(Long bookingId, MechanicAssignmentRequest request, String adminUsername) {
        ServiceBooking booking = bookingRepository.findDetailedById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getStatus() == BookingStatus.REJECTED
                || booking.getStatus() == BookingStatus.CANCELLED
                || booking.getStatus() == BookingStatus.DELIVERED) {
            throw new BusinessValidationException("Cannot assign a mechanic to a booking in status: " + booking.getStatus());
        }

        Mechanic mechanic = mechanicRepository.findById(request.mechanicId())
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic not found with id: " + request.mechanicId()));

        if (!mechanic.isActive()) {
            throw new BusinessValidationException("Selected mechanic is inactive.");
        }
        if (!mechanic.isAvailable()) {
            throw new BusinessValidationException("Selected mechanic is currently marked unavailable.");
        }

        boolean conflict = assignmentRepository.existsConflictingAssignment(
                mechanic.getId(),
                booking.getId(),
                BUSY_STATUSES,
                booking.getExpectedDropoffAt(),
                booking.getExpectedPickupAt()
        );
        if (conflict) {
            throw new DuplicateBookingException(
                    "Mechanic " + mechanic.getFullName() + " is already occupied with an overlapping active booking."
            );
        }

        Admin admin = adminRepository.findByUsernameIgnoreCase(adminUsername).orElse(null);

        assignmentRepository.deactivateExistingForBooking(bookingId);

        MechanicAssignment assignment = MechanicAssignment.builder()
                .booking(booking)
                .mechanic(mechanic)
                .assignedBy(admin)
                .assignedAt(LocalDateTime.now(ZoneOffset.UTC))
                .notes(request.notes() != null ? request.notes().trim() : null)
                .active(true)
                .build();
        MechanicAssignment saved = assignmentRepository.save(assignment);

        historyService.recordStatusChange(
                booking,
                booking.getStatus(),
                booking.getStatus(),
                adminUsername,
                "Assigned mechanic: " + mechanic.getFullName() + " (" + mechanic.getEmployeeCode() + ")"
                        + (request.notes() != null && !request.notes().isBlank() ? " - " + request.notes().trim() : "")
        );

        return MechanicMapper.toAssignmentResponse(saved);
    }

    private MechanicResponse enrichResponse(Mechanic m) {
        long activeTasks = assignmentRepository.countActiveBookingsForMechanic(m.getId(), BUSY_STATUSES);
        long completedTasks = assignmentRepository.countCompletedBookingsForMechanic(m.getId(), COMPLETED_STATUSES);
        return MechanicMapper.toResponse(m, activeTasks, completedTasks);
    }
}
