package com.bookish.book.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;

    @Value("${app.mail.from:no-reply@bookish.in}")
    private String fromEmail;

    @Async
    public void sendPasswordResetOtp(String toEmail, String otp) {
        String subject = "Bookish - Your Password Reset OTP";
        String body = """
                Hello,
                
                You requested to reset your Bookish account password.
                Your 6-digit verification code is: %s
                
                This code expires in 10 minutes. If you did not request this, please ignore this email.
                
                -Team Bookish
                """.formatted(otp);
        sendEmail(toEmail, subject, body);
    }

    @Async
    public void sendNewInquiryAlert(String sellerEmail, String sellerName, String buyerName, String bookTitle, String message) {
        String subject = "New Buy Request for \"" + bookTitle + "\" on Bookiss!";
        String body = """
                Hi %s,

                Good news! %s wants to buy your book "%s" on Bookiss.
                Buyer's message: "%s"

                Log in to your Bookiss dashboard to accept or decline this request. Your phone number stays hidden unless you accept.

                — Team Bookiss
                """.formatted(sellerName, buyerName, bookTitle, message);
        sendEmail(sellerEmail, subject, body);
    }

    @Async
    public void sendInquiryStatusUpdate(String buyerEmail, String buyerName, String sellerName, String bookTitle, String status) {
        boolean accepted = "ACCEPTED".equalsIgnoreCase(status);
        String subject = accepted
                ? "Request Accepted! Pickup details unlocked for \"" + bookTitle + "\""
                : "Update on your Bookiss request for \"" + bookTitle + "\"";

        String body = accepted
                ? """
                  Hi %s,

                  %s has ACCEPTED your buy request for "%s"!
                  Open your Bookiss "Sent Requests" tab now to view the seller's phone number and coordinate pickup.

                  — Team Bookiss
                  """.formatted(buyerName, sellerName, bookTitle)
                : """
                  Hi %s,

                  %s declined your buy request for "%s" (the book may already be reserved).
                  Browse more local listings in your area on Bookiss!

                  — Team Bookiss
                  """.formatted(buyerName, sellerName, bookTitle);

        sendEmail(buyerEmail, subject, body);
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(fromEmail);
            mail.setTo(to);
            mail.setSubject(subject);
            mail.setText(body);
            mailSender.send(mail);
        } catch (Exception e) {
            // Log error instead of crashing background thread if SMTP isn't configured in dev
            log.warn("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
