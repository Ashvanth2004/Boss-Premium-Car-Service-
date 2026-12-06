package com.autocare.invoice;

import com.autocare.common.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByBookingId(Long bookingId);

    boolean existsByBookingId(Long bookingId);

    @Query("""
            SELECT i FROM Invoice i
            JOIN FETCH i.booking b
            JOIN FETCH b.vehicle v
            WHERE i.id = :id
            """)
    Optional<Invoice> findDetailedById(@Param("id") Long id);

    @Query("""
            SELECT i FROM Invoice i
            JOIN FETCH i.booking b
            JOIN FETCH b.vehicle v
            ORDER BY i.issuedAt DESC
            """)
    List<Invoice> findAllDetailed();

    @Query("SELECT COALESCE(SUM(i.totalAmount), 0) FROM Invoice i WHERE i.paymentStatus = :status")
    BigDecimal sumTotalByPaymentStatus(@Param("status") PaymentStatus status);

    @Query("SELECT COALESCE(SUM(i.totalAmount), 0) FROM Invoice i")
    BigDecimal sumAllInvoicesTotal();
}
