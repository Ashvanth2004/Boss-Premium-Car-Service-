package com.autocare.admin;

import com.autocare.admin.dto.*;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.ResourceNotFoundException;
import com.autocare.exception.UnauthorizedException;
import com.autocare.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminAuthServiceImpl implements AdminAuthService {

    private final AdminRepository adminRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    @Transactional
    public AdminAuthResponse login(AdminLoginRequest request) {
        Admin admin = adminRepository.findByUsernameOrEmailIgnoreCase(request.usernameOrEmail().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid username/email or password."));

        if (!admin.isActive()) {
            throw new UnauthorizedException("Admin account is disabled.");
        }

        if (!passwordEncoder.matches(request.password(), admin.getPasswordHash())) {
            throw new UnauthorizedException("Invalid username/email or password.");
        }

        admin.setLastLoginAt(LocalDateTime.now(ZoneOffset.UTC));
        adminRepository.save(admin);

        String accessToken = jwtService.generateAccessToken(admin);
        String rawRefreshToken = createAndStoreRefreshToken(admin, UUID.randomUUID().toString());

        log.info("Admin '{}' authenticated successfully.", admin.getUsername());
        return new AdminAuthResponse(
                accessToken,
                rawRefreshToken,
                "Bearer",
                jwtService.getAccessTokenExpirationMs(),
                AdminMapper.toProfileResponse(admin)
        );
    }

    @Override
    @Transactional(noRollbackFor = UnauthorizedException.class)
    public AdminAuthResponse refresh(RefreshTokenRequest request) {
        String tokenHash = sha256Hex(request.refreshToken().trim());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token."));

        if (existing.isRevoked()) {
            // Token reuse detected — revoke entire family immediately
            refreshTokenRepository.revokeFamily(existing.getFamilyId());
            log.warn("Refresh token reuse detected for admin ID {}. Revoked token family {}.",
                    existing.getAdmin().getId(), existing.getFamilyId());
            throw new UnauthorizedException("Refresh token has been revoked. Please log in again.");
        }

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        if (existing.getExpiresAt().isBefore(now)) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token has expired. Please log in again.");
        }

        Admin admin = existing.getAdmin();
        if (!admin.isActive()) {
            refreshTokenRepository.revokeFamily(existing.getFamilyId());
            throw new UnauthorizedException("Admin account is disabled.");
        }

        // Rotate token: revoke old token and link to newly issued token
        String newRawRefreshToken = generateOpaqueToken();
        String newTokenHash = sha256Hex(newRawRefreshToken);

        existing.setRevoked(true);
        existing.setReplacedByTokenHash(newTokenHash);
        refreshTokenRepository.save(existing);

        RefreshToken rotated = RefreshToken.builder()
                .admin(admin)
                .tokenHash(newTokenHash)
                .familyId(existing.getFamilyId())
                .expiresAt(now.plusNanos(jwtService.getRefreshTokenExpirationMs() * 1_000_000L))
                .revoked(false)
                .build();
        refreshTokenRepository.save(rotated);

        String newAccessToken = jwtService.generateAccessToken(admin);
        return new AdminAuthResponse(
                newAccessToken,
                newRawRefreshToken,
                "Bearer",
                jwtService.getAccessTokenExpirationMs(),
                AdminMapper.toProfileResponse(admin)
        );
    }

    @Override
    @Transactional
    public void logout(String username, RefreshTokenRequest request) {
        if (request != null && request.refreshToken() != null && !request.refreshToken().isBlank()) {
            String tokenHash = sha256Hex(request.refreshToken().trim());
            refreshTokenRepository.findByTokenHash(tokenHash)
                    .ifPresent(token -> refreshTokenRepository.revokeFamily(token.getFamilyId()));
        } else if (username != null) {
            adminRepository.findByUsernameIgnoreCase(username)
                    .ifPresent(admin -> refreshTokenRepository.revokeAllByAdminId(admin.getId()));
        }
        log.info("Admin '{}' logged out and refresh tokens revoked.", username);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminProfileResponse getProfile(String username) {
        Admin admin = adminRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("Admin profile not found."));
        return AdminMapper.toProfileResponse(admin);
    }

    @Override
    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        Admin admin = adminRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("Admin account not found."));

        if (!passwordEncoder.matches(request.currentPassword(), admin.getPasswordHash())) {
            throw new BusinessValidationException("Current password is incorrect.");
        }

        if (passwordEncoder.matches(request.newPassword(), admin.getPasswordHash())) {
            throw new BusinessValidationException("New password must differ from your current password.");
        }

        admin.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        adminRepository.save(admin);

        // Revoke all active refresh tokens upon password change
        refreshTokenRepository.revokeAllByAdminId(admin.getId());
        log.info("Admin '{}' changed password successfully.", username);
    }

    private String createAndStoreRefreshToken(Admin admin, String familyId) {
        String rawToken = generateOpaqueToken();
        String hash = sha256Hex(rawToken);
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);

        RefreshToken entity = RefreshToken.builder()
                .admin(admin)
                .tokenHash(hash)
                .familyId(familyId)
                .expiresAt(now.plusNanos(jwtService.getRefreshTokenExpirationMs() * 1_000_000L))
                .revoked(false)
                .build();
        refreshTokenRepository.save(entity);
        return rawToken;
    }

    private String generateOpaqueToken() {
        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", e);
        }
    }
}
