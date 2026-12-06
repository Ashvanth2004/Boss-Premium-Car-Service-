package com.autocare.admin;

import com.autocare.admin.dto.*;
import com.autocare.exception.BusinessValidationException;
import com.autocare.exception.UnauthorizedException;
import com.autocare.security.JwtProperties;
import com.autocare.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HexFormat;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminAuthServiceImplTest {

    @Mock private AdminRepository adminRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AdminAuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(4);
        jwtService = new JwtService(new JwtProperties("test-secret-key-for-unit-tests-at-least-32-chars", 900000L, 604800000L));
        authService = new AdminAuthServiceImpl(adminRepository, refreshTokenRepository, passwordEncoder, jwtService);
    }

    @Test
    void login_succeedsAndIssuesJwtAndRefreshToken() {
        Admin admin = Admin.builder()
                .id(1L)
                .username("chiefadmin")
                .email("chief@autocare.local")
                .passwordHash(passwordEncoder.encode("SecretPass@123"))
                .fullName("Chief Admin")
                .role("ADMIN")
                .active(true)
                .build();

        when(adminRepository.findByUsernameOrEmailIgnoreCase("chief@autocare.local")).thenReturn(Optional.of(admin));
        when(adminRepository.save(any(Admin.class))).thenAnswer(inv -> inv.getArgument(0));
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AdminAuthResponse response = authService.login(new AdminLoginRequest("chief@autocare.local", "SecretPass@123"));

        assertNotNull(response.accessToken());
        assertNotNull(response.refreshToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals("chiefadmin", response.admin().username());
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void login_rejectsWrongPassword() {
        Admin admin = Admin.builder()
                .id(1L)
                .username("chiefadmin")
                .email("chief@autocare.local")
                .passwordHash(passwordEncoder.encode("SecretPass@123"))
                .fullName("Chief Admin")
                .role("ADMIN")
                .active(true)
                .build();

        when(adminRepository.findByUsernameOrEmailIgnoreCase("chiefadmin")).thenReturn(Optional.of(admin));

        assertThrows(UnauthorizedException.class,
                () -> authService.login(new AdminLoginRequest("chiefadmin", "WrongPassword")));
        verify(refreshTokenRepository, never()).save(any());
    }

    @Test
    void refresh_revokesFamilyWhenReusedTokenDetected() throws Exception {
        Admin admin = Admin.builder().id(1L).username("chiefadmin").email("c@a.com").role("ADMIN").active(true).build();
        String rawToken = "reused-raw-token";
        String hash = HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256").digest(rawToken.getBytes(StandardCharsets.UTF_8))
        );

        RefreshToken revokedToken = RefreshToken.builder()
                .id(10L)
                .admin(admin)
                .tokenHash(hash)
                .familyId("fam-123")
                .expiresAt(LocalDateTime.now(ZoneOffset.UTC).plusDays(3))
                .revoked(true)
                .build();

        when(refreshTokenRepository.findByTokenHash(hash)).thenReturn(Optional.of(revokedToken));

        assertThrows(UnauthorizedException.class, () -> authService.refresh(new RefreshTokenRequest(rawToken)));
        verify(refreshTokenRepository).revokeFamily("fam-123");
    }

    @Test
    void changePassword_validatesCurrentPasswordAndRevokesTokens() {
        Admin admin = Admin.builder()
                .id(1L)
                .username("chiefadmin")
                .passwordHash(passwordEncoder.encode("OldPass@123"))
                .build();

        when(adminRepository.findByUsernameIgnoreCase("chiefadmin")).thenReturn(Optional.of(admin));

        assertThrows(BusinessValidationException.class,
                () -> authService.changePassword("chiefadmin", new ChangePasswordRequest("WrongOld", "NewPass@456")));

        authService.changePassword("chiefadmin", new ChangePasswordRequest("OldPass@123", "NewPass@456"));
        assertTrue(passwordEncoder.matches("NewPass@456", admin.getPasswordHash()));
        verify(refreshTokenRepository).revokeAllByAdminId(1L);
    }
}
