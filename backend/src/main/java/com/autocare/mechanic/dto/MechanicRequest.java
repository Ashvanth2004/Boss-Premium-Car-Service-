package com.autocare.mechanic.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MechanicRequest(
        @NotBlank(message = "Employee code is required.")
        @Size(max = 30, message = "Employee code cannot exceed 30 characters.")
        String employeeCode,

        @NotBlank(message = "Full name is required.")
        @Size(max = 100, message = "Full name cannot exceed 100 characters.")
        String fullName,

        @NotBlank(message = "Phone number is required.")
        @Size(max = 20, message = "Phone number cannot exceed 20 characters.")
        String phone,

        @Email(message = "Invalid email format.")
        String email,

        @NotBlank(message = "Specialization is required.")
        @Size(max = 100, message = "Specialization cannot exceed 100 characters.")
        String specialization,

        Long serviceCenterId,

        Boolean available,

        Boolean active
) {
}
