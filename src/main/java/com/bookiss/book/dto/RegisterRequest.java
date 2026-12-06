package com.bookiss.book.dto;

public record RegisterRequest(
        String firstName,
        String lastName,
        String email,
        String password,
        String phone,
        String city,
        String country,
        String state,
        String zip
) {
}


