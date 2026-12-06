package com.autocare.booking;

import com.autocare.common.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ServiceBookingRepository extends JpaRepository<ServiceBooking, Long> {

    Optional<ServiceBooking> findByBookingReferenceIgnoreCase(String bookingReference);

    boolean existsByBookingReference(String bookingReference);

    boolean existsByVehicleVehicleNumberAndBookingReferenceIgnoreCase(String vehicleNumber, String bookingReference);

    @Query("""
            SELECT DISTINCT b FROM ServiceBooking b
            JOIN FETCH b.vehicle v
            LEFT JOIN FETCH b.serviceCenter sc
            LEFT JOIN FETCH b.bookingSlot sl
            LEFT JOIN FETCH b.bookingServices bs
            LEFT JOIN FETCH bs.service
            WHERE b.id = :id
            """)
    Optional<ServiceBooking> findDetailedById(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT b FROM ServiceBooking b
            JOIN FETCH b.vehicle v
            LEFT JOIN FETCH b.serviceCenter sc
            LEFT JOIN FETCH b.bookingSlot sl
            LEFT JOIN FETCH b.bookingServices bs
            LEFT JOIN FETCH bs.service
            WHERE UPPER(b.bookingReference) = UPPER(:ref)
            """)
    Optional<ServiceBooking> findDetailedByBookingReference(@Param("ref") String bookingReference);

    @Query("""
            SELECT COUNT(b) > 0 FROM ServiceBooking b
            WHERE b.vehicle.id = :vehicleId
              AND b.status IN :activeStatuses
              AND b.expectedDropoffAt < :expectedPickupAt
              AND b.expectedPickupAt > :expectedDropoffAt
            """)
    boolean existsOverlappingActiveBooking(
            @Param("vehicleId") Long vehicleId,
            @Param("activeStatuses") Collection<BookingStatus> activeStatuses,
            @Param("expectedDropoffAt") LocalDateTime expectedDropoffAt,
            @Param("expectedPickupAt") LocalDateTime expectedPickupAt
    );

    @Query("""
            SELECT DISTINCT b FROM ServiceBooking b
            JOIN FETCH b.vehicle v
            LEFT JOIN FETCH b.serviceCenter sc
            LEFT JOIN FETCH b.bookingSlot sl
            LEFT JOIN FETCH b.bookingServices bs
            LEFT JOIN FETCH bs.service
            WHERE v.vehicleNumber = :vehicleNumber
            ORDER BY b.bookingDate DESC, b.createdAt DESC
            """)
    List<ServiceBooking> findHistoryByVehicleNumber(@Param("vehicleNumber") String vehicleNumber);

    @Query("""
            SELECT DISTINCT b FROM ServiceBooking b
            JOIN FETCH b.vehicle v
            LEFT JOIN FETCH b.serviceCenter sc
            LEFT JOIN FETCH b.bookingSlot sl
            LEFT JOIN FETCH b.bookingServices bs
            WHERE (:vehicleNumber IS NULL OR UPPER(v.vehicleNumber) LIKE UPPER(CONCAT('%', :vehicleNumber, '%')))
              AND (:bookingReference IS NULL OR UPPER(b.bookingReference) LIKE UPPER(CONCAT('%', :bookingReference, '%')))
              AND (:bookingDate IS NULL OR b.bookingDate = :bookingDate)
              AND (:status IS NULL OR b.status = :status)
            ORDER BY b.createdAt DESC
            """)
    List<ServiceBooking> findFilteredBookings(
            @Param("vehicleNumber") String vehicleNumber,
            @Param("bookingReference") String bookingReference,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("status") BookingStatus status
    );

    long countByStatus(BookingStatus status);

    long countByStatusIn(Collection<BookingStatus> statuses);

    long countByBookingDate(LocalDate bookingDate);

    long countByBookingDateAfterAndStatusIn(LocalDate date, Collection<BookingStatus> statuses);
}
