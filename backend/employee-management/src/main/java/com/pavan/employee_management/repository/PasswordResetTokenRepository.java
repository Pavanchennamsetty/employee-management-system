package com.pavan.employee_management.repository;

import com.pavan.employee_management.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetTokenRepository
        extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByUsername(String username);

    void deleteByUsername(String username);
}