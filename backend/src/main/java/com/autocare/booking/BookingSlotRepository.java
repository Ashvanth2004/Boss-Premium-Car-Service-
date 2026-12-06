package com.autocare.booking;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingSlotRepository extends JpaRepository<BookingSlot, Long> {

    List<BookingSlot> findByServiceCenterIdAndSlotDateOrderByStartTimeAsc(Long serviceCenterId, LocalDate slotDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT s FROM BookingSlot s
            WHERE s.serviceCenter.id = :centerId
              AND s.slotDate = :slotDate
              AND s.startTime = :startTime
              AND s.endTime = :endTime
            """)
    Optional<BookingSlot> findForUpdate(
            @Param("centerId") Long centerId,
            @Param("slotDate") LocalDate slotDate,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM BookingSlot s WHERE s.id = :id")
    Optional<BookingSlot> findByIdForUpdate(@Param("id") Long id);
}
