package com.bookiss.book.repository;

import com.bookiss.book.model.company.CompanyModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<CompanyModel, Long> {
    Optional<CompanyModel> findByEmail(String email);
    boolean existsByEmail(String email);
    List<CompanyModel> findByCityIgnoreCase(String city);
    List<CompanyModel> findByZip(String zip);
}
