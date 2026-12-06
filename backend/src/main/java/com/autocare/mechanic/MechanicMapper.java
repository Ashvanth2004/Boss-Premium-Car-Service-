package com.autocare.mechanic;

import com.autocare.mechanic.dto.MechanicAssignmentResponse;
import com.autocare.mechanic.dto.MechanicResponse;

public final class MechanicMapper {

    private MechanicMapper() {
    }

    public static MechanicResponse toResponse(Mechanic mechanic, long activeTasks, long completedTasks) {
        return new MechanicResponse(
                mechanic.getId(),
                mechanic.getEmployeeCode(),
                mechanic.getFullName(),
                mechanic.getPhone(),
                mechanic.getEmail(),
                mechanic.getSpecialization(),
                mechanic.getServiceCenter() != null ? mechanic.getServiceCenter().getId() : null,
                mechanic.getServiceCenter() != null ? mechanic.getServiceCenter().getName() : null,
                mechanic.isAvailable(),
                mechanic.isActive(),
                activeTasks,
                completedTasks,
                mechanic.getCreatedAt()
        );
    }

    public static MechanicAssignmentResponse toAssignmentResponse(MechanicAssignment assignment) {
        return new MechanicAssignmentResponse(
                assignment.getId(),
                assignment.getBooking().getId(),
                assignment.getMechanic().getId(),
                assignment.getMechanic().getEmployeeCode(),
                assignment.getMechanic().getFullName(),
                assignment.getMechanic().getSpecialization(),
                assignment.getAssignedBy() != null ? assignment.getAssignedBy().getUsername() : "SYSTEM",
                assignment.getAssignedAt(),
                assignment.getNotes(),
                assignment.isActive()
        );
    }
}
