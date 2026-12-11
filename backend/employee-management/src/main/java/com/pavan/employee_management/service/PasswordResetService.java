
package com.pavan.employee_management.service;

import com.pavan.employee_management.entity.AdminUser;
import com.pavan.employee_management.entity.PasswordResetToken;
import com.pavan.employee_management.repository.AdminUserRepository;
import com.pavan.employee_management.repository.PasswordResetTokenRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;

@Service
public class PasswordResetService {

    private final AdminUserRepository adminRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SessionRegistry sessionRegistry;

    private final SecureRandom random = new SecureRandom();

    @Value("${ADMIN_USERNAME:emsadmin}")
    private String adminUsername;

    public PasswordResetService(
            AdminUserRepository adminRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            SessionRegistry sessionRegistry) {

        this.adminRepository = adminRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.sessionRegistry = sessionRegistry;
    }

    public void sendOtp() {
        if (!emailService.isAvailable()) {
            throw new IllegalStateException(
                "Password reset by email is currently unavailable."
            );
        }

        adminRepository.findByUsername(adminUsername)
                .orElseThrow(() ->
                    new IllegalStateException("Admin account not found."));

        PasswordResetToken token = tokenRepository
                .findByUsername(adminUsername)
                .orElseGet(PasswordResetToken::new);

        Instant now = Instant.now();

        if (token.getLastRequestTime() != null &&
            now.isBefore(token.getLastRequestTime().plusSeconds(60))) {
            throw new IllegalStateException(
                "Please wait 60 seconds before requesting another OTP."
            );
        }

        String otp = String.format("%06d", random.nextInt(1000000));

        token.setUsername(adminUsername);
        token.setOtpHash(passwordEncoder.encode(otp));
        token.setExpiryTime(now.plusSeconds(300));
        token.setLastRequestTime(now);
        token.setAttempts(0);

        tokenRepository.save(token);

        emailService.sendOtpEmail(otp);
    }

    public void resetPassword(String otp, String newPassword) {

        if (newPassword == null || newPassword.length() < 12) {
            throw new IllegalArgumentException(
                "Password must contain at least 12 characters."
            );
        }

        PasswordResetToken token = tokenRepository
                .findByUsername(adminUsername)
                .orElseThrow(() ->
                    new IllegalStateException(
                        "No password reset request found."
                    ));

        Instant now = Instant.now();

        if (token.getExpiryTime() == null ||
            !now.isBefore(token.getExpiryTime())) {
            throw new IllegalStateException(
                "OTP expired. Please request a new OTP."
            );
        }

        if (token.getAttempts() >= 5) {
            throw new IllegalStateException(
                "Too many incorrect attempts. Request a new OTP."
            );
        }

        if (otp == null ||
            !passwordEncoder.matches(otp, token.getOtpHash())) {

            token.setAttempts(token.getAttempts() + 1);
            tokenRepository.save(token);

            throw new IllegalArgumentException("Invalid OTP.");
        }

        AdminUser admin = adminRepository.findByUsername(adminUsername)
                .orElseThrow(() ->
                    new IllegalStateException("Admin account not found."));

        admin.setPassword(passwordEncoder.encode(newPassword));
        adminRepository.save(admin);

        // Expire all existing admin login sessions
        for (org.springframework.security.core.session.SessionInformation session
                : sessionRegistry.getAllSessions(adminUsername, false)) {
            session.expireNow();
        }

        tokenRepository.delete(token);
    }
}
