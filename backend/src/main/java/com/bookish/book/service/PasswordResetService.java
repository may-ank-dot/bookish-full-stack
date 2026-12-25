package com.bookish.book.service;

import com.bookish.book.model.auth.PasswordResetToken;
import com.bookish.book.repository.ClientRepository;
import com.bookish.book.repository.CompanyRepository;
import com.bookish.book.repository.PasswordResetTokenRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;
    private final CompanyRepository companyRepository;
    private final EmailService emailService;

    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional
    public void initiatePasswordReset(String email) {
        boolean userExists = clientRepository.existsByEmail(email) || companyRepository.existsByEmail(email);
        if (!userExists) {
            return;
        }
        tokenRepository.deleteByEmail(email);
        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setEmail(email);
        resetToken.setOtp(otp);
        resetToken.setExpiresAt(Instant.now().plus(10, ChronoUnit.MINUTES));
        resetToken.setUsed(false);
        tokenRepository.save(resetToken);

        emailService.sendPasswordResetOtp(email, otp);
    }
}
