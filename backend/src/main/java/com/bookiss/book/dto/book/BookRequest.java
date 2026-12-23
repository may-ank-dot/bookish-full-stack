package com.bookiss.book.dto.book;

import java.math.BigDecimal;
import java.util.List;

public record BookRequest(
        String title,
        String author,
        String category,
        String description,
        BigDecimal price,
        String bookCondition, // Optional for companies (defaults to NEW), forced to SECOND_HAND for clients
        Integer stock,
        List<String> imageUrls
) {}

