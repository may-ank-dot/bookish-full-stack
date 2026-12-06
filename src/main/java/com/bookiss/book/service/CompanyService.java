package com.bookiss.book.service;

import com.bookiss.book.dto.company.CompanyResponse;
import com.bookiss.book.model.company.CompanyModel;
import com.bookiss.book.repository.CompanyRepository;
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
