package com.autocare.booking.dto;

import java.math.BigDecimal;

public record DashboardStatsResponse(
        long totalVehicles,
        long totalBookings,
        long todaysBookings,
        long upcomingBookings,
        long pendingBookings,
        long confirmedBookings,
        long vehiclesReceived,
        long servicesInProgress,
        long completedServices,
        long vehiclesReadyForDelivery,
        long deliveredVehicles,
        long cancelledBookings,
        long rejectedBookings,
        long bookingsRequiringAttention,
        BigDecimal totalRevenue,
        BigDecimal totalInvoicedAmount
) {
}
