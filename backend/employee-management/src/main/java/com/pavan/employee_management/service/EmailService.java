
package com.pavan.employee_management.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.username:}")
    private String adminEmail;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    public boolean isAvailable() {
        return mailSenderProvider.getIfAvailable() != null
                && adminEmail != null
                && !adminEmail.isBlank();
    }

    public void sendOtpEmail(String otp) {

        JavaMailSender mailSender =
                mailSenderProvider.getIfAvailable();

        if (mailSender == null || adminEmail == null
                || adminEmail.isBlank()) {
            throw new IllegalStateException(
                    "Password reset email is unavailable."
            );
        }

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(adminEmail);
        message.setSubject("EMS Portal - Password Reset OTP");

        message.setText(
                "Your EMS Portal password reset OTP is: " + otp
                + "\n\nThis OTP is valid for 5 minutes."
                + "\nIf you did not request this, ignore this email."
        );

        mailSender.send(message);
    }
}
