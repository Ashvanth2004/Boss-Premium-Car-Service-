package com.autocare.common;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BookingStatusTest {

    @Test
    void validLifecycleTransitionsArePermitted() {
        assertTrue(BookingStatus.PENDING.canTransitionTo(BookingStatus.CONFIRMED));
        assertTrue(BookingStatus.PENDING.canTransitionTo(BookingStatus.REJECTED));
        assertTrue(BookingStatus.CONFIRMED.canTransitionTo(BookingStatus.VEHICLE_RECEIVED));
        assertTrue(BookingStatus.VEHICLE_RECEIVED.canTransitionTo(BookingStatus.IN_PROGRESS));
        assertTrue(BookingStatus.IN_PROGRESS.canTransitionTo(BookingStatus.COMPLETED));
        assertTrue(BookingStatus.COMPLETED.canTransitionTo(BookingStatus.READY_FOR_DELIVERY));
        assertTrue(BookingStatus.READY_FOR_DELIVERY.canTransitionTo(BookingStatus.DELIVERED));
    }

    @Test
    void invalidOrTerminalTransitionsAreBlocked() {
        assertFalse(BookingStatus.PENDING.canTransitionTo(BookingStatus.DELIVERED));
        assertFalse(BookingStatus.PENDING.canTransitionTo(BookingStatus.IN_PROGRESS));
        assertFalse(BookingStatus.COMPLETED.canTransitionTo(BookingStatus.PENDING));
        assertFalse(BookingStatus.DELIVERED.canTransitionTo(BookingStatus.CONFIRMED));
        assertFalse(BookingStatus.REJECTED.canTransitionTo(BookingStatus.CONFIRMED));
        assertFalse(BookingStatus.CANCELLED.canTransitionTo(BookingStatus.CONFIRMED));
    }
}
