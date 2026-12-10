
package com.pavan.employee_management.controller;

import com.pavan.employee_management.service.PasswordResetService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

    private final PasswordResetService resetService;

    public PasswordResetController(PasswordResetService resetService) {
        this.resetService = resetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> sendOtp() {
        try {
            resetService.sendOtp();
            return ResponseEntity.ok(
                Map.of("message", "OTP sent to registered admin email.")
            );
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> request) {
        try {
            resetService.resetPassword(
                request.get("otp"),
                request.get("newPassword")
            );

            return ResponseEntity.ok(
                Map.of("message", "Password reset successfully.")
            );

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("message", e.getMessage())
            );
        }
    }
}
