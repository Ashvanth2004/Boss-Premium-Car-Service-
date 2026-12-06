package com.autocare.admin;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Bootstraps an initial admin account purely from environment/externalized configuration
 * when the admins table is empty. Never hardcodes credentials in source code.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrapRunner implements ApplicationRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${autocare.bootstrap.admin.enabled:true}")
    private boolean enabled;

    @Value("${autocare.bootstrap.admin.username:}")
    private String username;

    @Value("${autocare.bootstrap.admin.email:}")
    private String email;

    @Value("${autocare.bootstrap.admin.password:}")
    private String password;

    @Value("${autocare.bootstrap.admin.full-name:System Administrator}")
    private String fullName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled) {
            return;
        }
        if (adminRepository.count() > 0) {
            return;
        }
        if (username == null || username.isBlank()
                || email == null || email.isBlank()
                || password == null || password.isBlank()) {
            log.warn("No admin accounts exist and bootstrap credentials (AUTOCARE_ADMIN_USERNAME, AUTOCARE_ADMIN_EMAIL, AUTOCARE_ADMIN_PASSWORD) were not provided.");
            return;
        }

        Admin admin = Admin.builder()
                .username(username.trim())
                .email(email.trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(password))
                .fullName(fullName.trim())
                .role("ADMIN")
                .active(true)
                .build();
        adminRepository.save(admin);
        log.info("Bootstrapped initial ADMIN account '{}' from environment configuration.", admin.getUsername());
    }
}
