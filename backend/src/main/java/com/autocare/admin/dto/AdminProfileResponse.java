package com.autocare.admin.dto;

import java.time.LocalDateTime;

public record AdminProfileResponse(
        Long id,
        String username,
        String email,
        String fullName,
        String role,
        boolean active,
        LocalDateTime lastLoginAt,
        LocalDateTime createdAt
) {
}
