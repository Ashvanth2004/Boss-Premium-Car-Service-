package com.autocare.booking;

import com.autocare.common.BaseEntity;
import com.autocare.common.BookingStatus;
import com.autocare.service.ServiceCenter;
import com.autocare.vehicle.Vehicle;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "service_bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceBooking extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_reference", nullable = false, unique = true, length = 32)
    private String bookingReference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_center_id")
    private ServiceCenter serviceCenter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_slot_id")
    private BookingSlot bookingSlot;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "expected_dropoff_at", nullable = false)
    private LocalDateTime expectedDropoffAt;

    @Column(name = "expected_pickup_at", nullable = false)
    private LocalDateTime expectedPickupAt;

    @Column(name = "actual_received_at")
    private LocalDateTime actualReceivedAt;

    @Column(name = "actual_service_start_at")
    private LocalDateTime actualServiceStartAt;

    @Column(name = "actual_service_completion_at")
    private LocalDateTime actualServiceCompletionAt;

    @Column(name = "actual_delivered_at")
    private LocalDateTime actualDeliveredAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private BookingStatus status = BookingStatus.PENDING;

    @Column(name = "customer_contact", length = 20)
    private String customerContact;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "progress_notes", columnDefinition = "TEXT")
    private String progressNotes;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "vehicle_condition_notes", length = 500)
    private String vehicleConditionNotes;

    @Column(name = "spare_parts_used", columnDefinition = "TEXT")
    private String sparePartsUsed;

    @Column(name = "labour_charges", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal labourCharges = BigDecimal.ZERO;

    @Column(name = "parts_charges", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal partsCharges = BigDecimal.ZERO;

    @Column(name = "additional_charges", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal additionalCharges = BigDecimal.ZERO;

    @Column(name = "estimated_total", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal estimatedTotal = BigDecimal.ZERO;

    @Column(name = "confirmed_by", length = 100)
    private String confirmedBy;

    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    @Column(name = "received_by", length = 100)
    private String receivedBy;

    @Column(name = "started_by", length = 100)
    private String startedBy;

    @Column(name = "completed_by", length = 100)
    private String completedBy;

    @Column(name = "ready_for_delivery_by", length = 100)
    private String readyForDeliveryBy;

    @Column(name = "ready_for_delivery_at")
    private LocalDateTime readyForDeliveryAt;

    @Column(name = "delivered_by", length = 100)
    private String deliveredBy;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BookingServiceItem> bookingServices = new ArrayList<>();

    public void addServiceItem(BookingServiceItem item) {
        item.setBooking(this);
        this.bookingServices.add(item);
    }
}
