package com.autocare.booking;

import com.autocare.common.BookingStatus;
import com.autocare.common.VehicleType;
import com.autocare.vehicle.Vehicle;
import com.autocare.vehicle.VehicleRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class ServiceBookingRepositoryTest {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private ServiceBookingRepository bookingRepository;

    @Test
    void detectsOverlappingActiveBookingAndAllowsMultipleHistoricalBookings() {
        Vehicle vehicle = vehicleRepository.save(Vehicle.builder()
                .vehicleNumber("DL01CD9999")
                .vehicleType(VehicleType.CAR)
                .brand("Hyundai")
                .model("Creta")
                .build());

        LocalDate tomorrow = LocalDate.now().plusDays(1);
        LocalDateTime slotStart = tomorrow.atTime(9, 0);
        LocalDateTime slotEnd = tomorrow.atTime(13, 0);

        ServiceBooking firstBooking = bookingRepository.save(ServiceBooking.builder()
                .bookingReference("AC-TEST-0001")
                .vehicle(vehicle)
                .bookingDate(tomorrow)
                .expectedDropoffAt(slotStart)
                .expectedPickupAt(slotEnd)
                .status(BookingStatus.CONFIRMED)
                .estimatedTotal(new BigDecimal("3499.00"))
                .build());

        assertTrue(bookingRepository.existsOverlappingActiveBooking(
                vehicle.getId(),
                BookingStatus.ACTIVE_STATUSES,
                tomorrow.atTime(11, 0),
                tomorrow.atTime(15, 0)
        ));

        // Non-overlapping evening slot should be permitted
        assertFalse(bookingRepository.existsOverlappingActiveBooking(
                vehicle.getId(),
                BookingStatus.ACTIVE_STATUSES,
                tomorrow.atTime(14, 0),
                tomorrow.atTime(18, 0)
        ));

        // Second non-overlapping booking is stored without overwriting firstBooking
        bookingRepository.save(ServiceBooking.builder()
                .bookingReference("AC-TEST-0002")
                .vehicle(vehicle)
                .bookingDate(tomorrow.plusDays(3))
                .expectedDropoffAt(tomorrow.plusDays(3).atTime(9, 0))
                .expectedPickupAt(tomorrow.plusDays(3).atTime(13, 0))
                .status(BookingStatus.DELIVERED)
                .estimatedTotal(new BigDecimal("1299.00"))
                .build());

        List<ServiceBooking> history = bookingRepository.findHistoryByVehicleNumber("DL01CD9999");
        assertEquals(2, history.size());
        assertNotNull(firstBooking.getId());
    }
}
