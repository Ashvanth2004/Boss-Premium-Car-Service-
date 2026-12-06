package com.autocare.booking;

import com.autocare.booking.dto.BookingActionRequest;
import com.autocare.booking.dto.BookingResponse;
import com.autocare.booking.dto.CreateBookingRequest;
import com.autocare.common.BookingStatus;
import com.autocare.common.ServiceVehicleType;
import com.autocare.common.VehicleType;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.DuplicateBookingException;
import com.autocare.exception.InvalidStatusTransitionException;
import com.autocare.history.ServiceHistoryService;
import com.autocare.invoice.InvoiceRepository;
import com.autocare.mechanic.MechanicAssignmentRepository;
import com.autocare.notification.NotificationService;
import com.autocare.service.ServiceCenter;
import com.autocare.service.ServiceCenterRepository;
import com.autocare.service.ServiceItem;
import com.autocare.service.ServiceRepository;
import com.autocare.vehicle.Vehicle;
import com.autocare.vehicle.VehicleRepository;
import com.autocare.vehicle.VehicleService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceImplTest {

    @Mock private ServiceBookingRepository bookingRepository;
    @Mock private VehicleService vehicleService;
    @Mock private VehicleRepository vehicleRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private ServiceRepository serviceRepository;
    @Mock private ServiceCenterRepository serviceCenterRepository;
    @Mock private SlotService slotService;
    @Mock private MechanicAssignmentRepository assignmentRepository;
    @Mock private InvoiceRepository invoiceRepository;
    @Mock private ServiceHistoryService historyService;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private BookingServiceImpl bookingService;

    @Test
    void createPublicBooking_rejectsPickupBeforeDropoff() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        CreateBookingRequest request = new CreateBookingRequest(
                "MH12AB1234", VehicleType.CAR, "Honda", "City", 2022, "White",
                "Amit", "9876543210", null, null, List.of(1L),
                tomorrow, tomorrow.atTime(12, 0), tomorrow.atTime(10, 0), "Check brakes"
        );

        assertThrows(BusinessValidationException.class, () -> bookingService.createPublicBooking(request));
        verifyNoInteractions(bookingRepository);
    }

    @Test
    void createPublicBooking_throwsDuplicateWhenOverlappingActiveSlotExists() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        LocalDateTime dropoff = tomorrow.atTime(9, 0);
        LocalDateTime pickup = tomorrow.atTime(17, 0);

        Vehicle vehicle = Vehicle.builder()
                .id(10L)
                .vehicleNumber("MH12AB1234")
                .vehicleType(VehicleType.CAR)
                .brand("Honda")
                .model("City")
                .build();

        when(serviceCenterRepository.findByActiveTrueOrderByNameAsc())
                .thenReturn(List.of(ServiceCenter.builder().id(1L).name("Central").openingTime("08:00").closingTime("20:00").active(true).build()));
        when(vehicleService.getOrCreateVehicle(any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(vehicle);
        when(bookingRepository.existsOverlappingActiveBooking(eq(10L), anyCollection(), eq(dropoff), eq(pickup)))
                .thenReturn(true);

        CreateBookingRequest request = new CreateBookingRequest(
                "mh12ab1234", VehicleType.CAR, "Honda", "City", 2022, "White",
                "Amit", "9876543210", null, null, List.of(1L),
                tomorrow, dropoff, pickup, null
        );

        assertThrows(DuplicateBookingException.class, () -> bookingService.createPublicBooking(request));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void createPublicBooking_rejectsIncompatibleServiceForBike() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        LocalDateTime dropoff = tomorrow.atTime(9, 0);
        LocalDateTime pickup = tomorrow.atTime(13, 0);

        Vehicle bike = Vehicle.builder()
                .id(11L)
                .vehicleNumber("KA05XY4321")
                .vehicleType(VehicleType.BIKE)
                .brand("Yamaha")
                .model("R15")
                .build();

        ServiceItem carOnlyService = ServiceItem.builder()
                .id(1L)
                .code("CAR-AC")
                .name("Car AC Service")
                .vehicleType(ServiceVehicleType.CAR)
                .basePrice(new BigDecimal("1999.00"))
                .estimatedDurationMinutes(90)
                .active(true)
                .build();

        when(serviceCenterRepository.findByActiveTrueOrderByNameAsc())
                .thenReturn(List.of(ServiceCenter.builder().id(1L).name("Central").openingTime("08:00").closingTime("20:00").active(true).build()));
        when(vehicleService.getOrCreateVehicle(any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(bike);
        when(bookingRepository.existsOverlappingActiveBooking(anyLong(), anyCollection(), any(), any()))
                .thenReturn(false);
        when(serviceRepository.findAllById(anyIterable()))
                .thenReturn(List.of(carOnlyService));

        CreateBookingRequest request = new CreateBookingRequest(
                "KA05XY4321", VehicleType.BIKE, "Yamaha", "R15", 2023, "Blue",
                "Rohan", "9999988888", null, null, List.of(1L),
                tomorrow, dropoff, pickup, null
        );

        assertThrows(BusinessValidationException.class, () -> bookingService.createPublicBooking(request));
    }

    @Test
    void startServicing_throwsInvalidTransitionWhenStillPending() {
        Vehicle vehicle = Vehicle.builder().id(1L).vehicleNumber("MH12AB1234").vehicleType(VehicleType.CAR).brand("Tata").model("Nexon").build();
        ServiceBooking booking = ServiceBooking.builder()
                .id(5L)
                .bookingReference("AC-20261206-ABC123")
                .vehicle(vehicle)
                .status(BookingStatus.PENDING)
                .build();

        when(bookingRepository.findDetailedById(5L)).thenReturn(Optional.of(booking));

        assertThrows(InvalidStatusTransitionException.class,
                () -> bookingService.startServicing(5L, new BookingActionRequest("Start", null), "admin"));
    }

    @Test
    void receiveVehicle_recordsActualReceivedTimestampAndLogsHistory() {
        Vehicle vehicle = Vehicle.builder().id(1L).vehicleNumber("MH12AB1234").vehicleType(VehicleType.CAR).brand("Tata").model("Nexon").build();
        ServiceBooking booking = ServiceBooking.builder()
                .id(5L)
                .bookingReference("AC-20261206-ABC123")
                .vehicle(vehicle)
                .bookingDate(LocalDate.now())
                .expectedDropoffAt(LocalDateTime.now())
                .expectedPickupAt(LocalDateTime.now().plusHours(4))
                .status(BookingStatus.CONFIRMED)
                .estimatedTotal(new BigDecimal("3499.00"))
                .build();

        LocalDateTime receivedTime = LocalDateTime.of(2026, 12, 6, 10, 15);
        when(bookingRepository.findDetailedById(5L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(ServiceBooking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(assignmentRepository.findActiveByBookingId(5L)).thenReturn(Optional.empty());
        when(invoiceRepository.findByBookingId(5L)).thenReturn(Optional.empty());
        when(historyService.getBookingHistory(5L)).thenReturn(List.of());

        BookingResponse response = bookingService.receiveVehicle(
                5L,
                new BookingActionRequest("Arrived on time", receivedTime, "No scratches", null, null, null, null),
                "admin"
        );

        assertEquals(BookingStatus.VEHICLE_RECEIVED, response.status());
        assertEquals(receivedTime, response.actualReceivedAt());
        assertEquals("No scratches", response.vehicleConditionNotes());
        verify(historyService).recordStatusChange(
                any(ServiceBooking.class),
                eq(BookingStatus.CONFIRMED),
                eq(BookingStatus.VEHICLE_RECEIVED),
                eq("admin"),
                eq("Arrived on time")
        );
    }
}
