package com.bookiss.book.controller;

import com.bookiss.book.dto.company.CompanyResponse;
import com.bookiss.book.model.company.CompanyModel;
import com.bookiss.book.service.CompanyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;

    // Public: Find local book brands/stores in a selected city
    @GetMapping
    public ResponseEntity<List<CompanyResponse>> getCompaniesByArea(@RequestParam String city) {
        return ResponseEntity.ok(companyService.getCompaniesByCity(city));
    }

    // Public: View single brand details
    @GetMapping("/{id}")
    public ResponseEntity<CompanyResponse> getCompanyDetails(@PathVariable Long id) {
        System.out.println("hello");
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }

    // Protected: Logged-in Company views its own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<CompanyResponse> getMyCompanyProfile(@AuthenticationPrincipal CompanyModel company) {
        return ResponseEntity.ok(CompanyResponse.fromEntity(company));
    }
}
