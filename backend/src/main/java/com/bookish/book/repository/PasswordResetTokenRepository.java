package com.bookish.book.repository;

import com.bookish.book.model.auth.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findTopByEmailAndUsedFalseOrderByExpiresAtDesc(String token);
    void deleteByEmail(String email);
}
