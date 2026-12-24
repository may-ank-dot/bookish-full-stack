package com.bookiss.book.dto.client;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 50, message = "First name must be under 50 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 50, message = "Last name must be under 50 characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Please provide valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 60, message = "Password must be at least 6 characters")
        String password,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9+\\-\\s]{10,15}$", message = "Invalid phone number")
        String phone,

        @NotBlank(message = "City is required")
        String city,

        @NotBlank(message = "Locality is required")
        String locality,
        String country,
        String state,

        @NotBlank(message = "PIN / Zip code is required")
        @Size(min = 4, max = 10, message = "Invalid PIN / Zip code")
        String zip
) {
}


