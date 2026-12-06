package com.autocare.admin.dto;

public record AdminAuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresInMs,
        AdminProfileResponse admin
) {
}
