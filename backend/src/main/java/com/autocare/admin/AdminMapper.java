package com.autocare.admin;

import com.autocare.admin.dto.AdminProfileResponse;

public final class AdminMapper {

    private AdminMapper() {
    }

    public static AdminProfileResponse toProfileResponse(Admin admin) {
        return new AdminProfileResponse(
                admin.getId(),
                admin.getUsername(),
                admin.getEmail(),
                admin.getFullName(),
                admin.getRole(),
                admin.isActive(),
                admin.getLastLoginAt(),
                admin.getCreatedAt()
        );
    }
}
