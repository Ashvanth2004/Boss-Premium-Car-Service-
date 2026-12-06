package com.autocare.common;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public enum BookingStatus {
    PENDING,
    CONFIRMED,
    REJECTED,
    VEHICLE_RECEIVED,
    IN_PROGRESS,
    COMPLETED,
    READY_FOR_DELIVERY,
    DELIVERED,
    CANCELLED;

    private static final Map<BookingStatus, Set<BookingStatus>> ALLOWED_TRANSITIONS = Map.of(
            PENDING, EnumSet.of(CONFIRMED, REJECTED, CANCELLED),
            CONFIRMED, EnumSet.of(VEHICLE_RECEIVED, REJECTED, CANCELLED),
            REJECTED, EnumSet.noneOf(BookingStatus.class),
            VEHICLE_RECEIVED, EnumSet.of(IN_PROGRESS, CANCELLED),
            IN_PROGRESS, EnumSet.of(COMPLETED),
            COMPLETED, EnumSet.of(READY_FOR_DELIVERY),
            READY_FOR_DELIVERY, EnumSet.of(DELIVERED),
            DELIVERED, EnumSet.noneOf(BookingStatus.class),
            CANCELLED, EnumSet.noneOf(BookingStatus.class)
    );

    public static final Set<BookingStatus> ACTIVE_STATUSES = EnumSet.of(
            PENDING, CONFIRMED, VEHICLE_RECEIVED, IN_PROGRESS, COMPLETED, READY_FOR_DELIVERY
    );

    public boolean canTransitionTo(BookingStatus target) {
        return ALLOWED_TRANSITIONS.getOrDefault(this, EnumSet.noneOf(BookingStatus.class)).contains(target);
    }

    public Set<BookingStatus> allowedNextStatuses() {
        return ALLOWED_TRANSITIONS.getOrDefault(this, EnumSet.noneOf(BookingStatus.class));
    }
}
