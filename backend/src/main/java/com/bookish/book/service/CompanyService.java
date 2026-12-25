package com.bookish.book.service;

import com.bookish.book.dto.company.CompanyResponse;
import com.bookish.book.model.company.CompanyModel;
import com.bookish.book.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;

    public List<CompanyResponse> getCompaniesByCity(String city) {
        return companyRepository.findByCityIgnoreCase(city)
                .stream()
                .map(CompanyResponse::fromEntity)
                .toList();
    }

    public CompanyResponse getCompanyById(Long id) {
        CompanyModel company = companyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));
        return CompanyResponse.fromEntity(company);
    }
}
