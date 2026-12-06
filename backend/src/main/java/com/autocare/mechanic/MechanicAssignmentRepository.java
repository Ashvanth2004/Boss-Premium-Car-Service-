package com.autocare.mechanic;

import com.autocare.common.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface MechanicAssignmentRepository extends JpaRepository<MechanicAssignment, Long> {

    @Query("""
            SELECT ma FROM MechanicAssignment ma
            JOIN FETCH ma.mechanic m
            LEFT JOIN FETCH ma.assignedBy
            WHERE ma.booking.id = :bookingId AND ma.active = true
            """)
    Optional<MechanicAssignment> findActiveByBookingId(@Param("bookingId") Long bookingId);

    @Query("""
            SELECT ma FROM MechanicAssignment ma
            JOIN FETCH ma.mechanic m
            LEFT JOIN FETCH ma.assignedBy
            WHERE ma.booking.id = :bookingId
            ORDER BY ma.assignedAt DESC
            """)
    List<MechanicAssignment> findAllByBookingId(@Param("bookingId") Long bookingId);

    @Modifying
    @Query("UPDATE MechanicAssignment ma SET ma.active = false WHERE ma.booking.id = :bookingId AND ma.active = true")
    void deactivateExistingForBooking(@Param("bookingId") Long bookingId);

    @Query("""
            SELECT COUNT(ma) > 0 FROM MechanicAssignment ma
            WHERE ma.mechanic.id = :mechanicId
              AND ma.active = true
              AND ma.booking.id <> :bookingId
              AND ma.booking.status IN :busyStatuses
              AND ma.booking.expectedDropoffAt < :expectedPickupAt
              AND ma.booking.expectedPickupAt > :expectedDropoffAt
            """)
    boolean existsConflictingAssignment(
            @Param("mechanicId") Long mechanicId,
            @Param("bookingId") Long bookingId,
            @Param("busyStatuses") Collection<BookingStatus> busyStatuses,
            @Param("expectedDropoffAt") LocalDateTime expectedDropoffAt,
            @Param("expectedPickupAt") LocalDateTime expectedPickupAt
    );

    @Query("""
            SELECT COUNT(ma) FROM MechanicAssignment ma
            WHERE ma.mechanic.id = :mechanicId
              AND ma.active = true
              AND ma.booking.status IN :activeStatuses
            """)
    long countActiveBookingsForMechanic(
            @Param("mechanicId") Long mechanicId,
            @Param("activeStatuses") Collection<BookingStatus> activeStatuses
    );

    @Query("""
            SELECT COUNT(ma) FROM MechanicAssignment ma
            WHERE ma.mechanic.id = :mechanicId
              AND ma.active = true
              AND ma.booking.status IN :completedStatuses
            """)
    long countCompletedBookingsForMechanic(
            @Param("mechanicId") Long mechanicId,
            @Param("completedStatuses") Collection<BookingStatus> completedStatuses
    );
}
