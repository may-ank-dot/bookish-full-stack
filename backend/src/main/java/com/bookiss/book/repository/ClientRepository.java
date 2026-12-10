package com.bookiss.book.repository;

import com.bookiss.book.model.client.ClientModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClientRepository extends JpaRepository<ClientModel, Long> {
    Optional<ClientModel> findByEmail(String email);
    boolean existsByEmail(String email);
}
