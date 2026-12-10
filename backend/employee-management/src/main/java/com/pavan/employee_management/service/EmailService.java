package com.pavan.employee_management.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String adminEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendOtpEmail(String otp) {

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