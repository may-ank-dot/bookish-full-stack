package com.bookiss.book.dto.company;

import jakarta.validation.constraints.*;

public record CompanyRegisterRequest(
        @NotBlank(message = "Bookstore name is required")
        @Size(max = 100, message = "Bookstore must be under 100 characters")
        String brandName,

        @NotBlank(message = "Email is required")
        @Email(message = "Please provide a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 60, message = "Password must be atleast 6 characters")
        String password,

        @NotEmpty(message = "Store phone number is required")
        @Pattern(regexp = "^[0-9+\\-\\s]{10,15}$", message = "Invalid phone number")
        String phone,

        @NotBlank(message = "Store address is required")
        @Size(max = 250, message = "Address must be under 250 characters")
        String address,

        @NotBlank(message = "City is required")
        String city,

        @NotBlank(message = "Locality is required")
        String locality,
        String state,
        String country,

        @NotBlank(message = "PIN / ZIP code is required")
        @Size(min = 4 , max = 10, message = "Invalid PIN / ZIP code")
        String zip
) {}
