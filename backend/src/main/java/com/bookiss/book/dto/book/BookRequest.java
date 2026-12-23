package com.bookiss.book.dto.book;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public record BookRequest(
        @NotBlank(message = "Book title is required")
        @Size(max = 150, message = "Title cannot exceed 150 characters")
        String title,

        @NotBlank(message = "Author name is required")
        @Size(max = 100, message = "Author name cannot exceed 100 characters")
        String author,

        @NotBlank(message = "Category is required")
        String category,

        @Size(max = 1000, message = "Description cannot exceed 1000 characters")
        String description,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
        @DecimalMax(value = "100000.0", message = "Price cannot exceed 1,00,000")
        BigDecimal price,

        String bookCondition,

        @Min(value = 0, message = "Stock cannot be negative")
        Integer stock,

        @Size(max = 6, message = "Maximum 6 photos allowed per book")
        List<String> imageUrls
) {}
