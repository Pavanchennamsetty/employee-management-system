
package com.pavan.employee_management.service;

import com.pavan.employee_management.entity.AdminUser;
import com.pavan.employee_management.repository.AdminUserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminDataInitializer implements CommandLineRunner {

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_USERNAME:}")
    private String adminUsername;

    @Value("${ADMIN_PASSWORD:}")
    private String adminPassword;

    public AdminDataInitializer(
            AdminUserRepository adminUserRepository,
            PasswordEncoder passwordEncoder) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (adminUsername.isBlank() || adminPassword.isBlank()) {
            System.out.println("Admin setup skipped: credentials not configured.");
            return;
        }

        if (adminPassword.length() < 12) {
            throw new IllegalStateException(
                "Admin password must contain at least 12 characters."
            );
        }

        if (adminUserRepository.existsByUsername(adminUsername)) {
            System.out.println("Admin account already exists.");
            return;
        }

        AdminUser admin = new AdminUser();
        admin.setUsername(adminUsername);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");

        adminUserRepository.save(admin);

        System.out.println("Initial admin account created successfully.");
    }
}
