package com.bookiss.book.dto.company;

public record CompanyRegisterRequest(
        
        String brandName,
        String email,
        String password,
        String phone,
        String address,
        String city,
        String state,
        String country,
        String zip
) {}
