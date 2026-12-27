package com.bookish.book.service;

import com.bookish.book.model.auth.PasswordResetToken;
import com.bookish.book.model.client.ClientModel;
import com.bookish.book.model.company.CompanyModel;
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
import java.util.Optional;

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
    @Transactional
    public void resetPassword(String email, String otp, String newPassword) {
        PasswordResetToken token = tokenRepository
                .findTopByEmailAndUsedFalseOrderByExpiresAtDesc(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired OTP"));

        if (token.getExpiresAt().isBefore(Instant.now()) || !token.getOtp().equals(otp)) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        Optional<ClientModel> clientOpt = clientRepository.findByEmail(email);
        if (clientOpt.isPresent()) {
            ClientModel client = clientOpt.get();
            client.setPassword(passwordEncoder.encode(newPassword));
            clientRepository.save(client);
        } else {
            CompanyModel company = companyRepository.findByEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException("Account not found"));
            company.setPassword(passwordEncoder.encode(newPassword));
            companyRepository.save(company);
        }

        token.setUsed(true);
        tokenRepository.save(token);
    }
}
