package com.bookiss.book.dto.company;

import com.bookiss.book.model.company.CompanyModel;

public record CompanyResponse(
        Long id,
        String brandName,
        String email,
        String phone,
        String address,
        String city,
        String locality,
        String state,
        String country,
        String zip
) {
    public static CompanyResponse fromEntity(CompanyModel company) {
        return new CompanyResponse(
                company.getId(),
                company.getBrandName(),
                company.getEmail(),
                company.getPhone(),
                company.getAddress(),
                company.getLocality(),
                company.getCity(),
                company.getState(),
                company.getCountry(),
                company.getZip()
        );
    }
}

