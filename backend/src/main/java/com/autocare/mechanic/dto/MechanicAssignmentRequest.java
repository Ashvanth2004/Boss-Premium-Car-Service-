package com.autocare.mechanic.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MechanicAssignmentRequest(
        @NotNull(message = "Mechanic ID is required.")
        Long mechanicId,

        @Size(max = 500, message = "Assignment notes cannot exceed 500 characters.")
        String notes
) {
}
