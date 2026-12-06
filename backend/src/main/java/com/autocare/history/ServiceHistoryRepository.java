package com.autocare.history;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceHistoryRepository extends JpaRepository<ServiceHistory, Long> {

    List<ServiceHistory> findByBookingIdOrderByChangedAtAsc(Long bookingId);

    @Query("""
            SELECT h FROM ServiceHistory h
            JOIN FETCH h.booking b
            JOIN FETCH b.vehicle v
            WHERE v.vehicleNumber = :vehicleNumber
            ORDER BY h.changedAt DESC
            """)
    List<ServiceHistory> findByVehicleNumberOrderByChangedAtDesc(@Param("vehicleNumber") String vehicleNumber);

    @Query("""
            SELECT h FROM ServiceHistory h
            JOIN FETCH h.booking b
            JOIN FETCH b.vehicle v
            ORDER BY h.changedAt DESC
            """)
    List<ServiceHistory> findAllWithBookingAndVehicle();
}
