package com.bookiss.book.dto.client;

public record UpdateClientRequest(
        String firstName,
        String lastName,
        String phone,
        String city,
        String locality,
        String country,
        String state,
        String zip
) {}

