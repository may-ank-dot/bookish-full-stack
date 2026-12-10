package com.bookiss.book.dto.book;

import java.math.BigDecimal;

public record BookRequest(
        String title,
        String author,
        String category,
        String description,
        BigDecimal price,
        String bookCondition, // Optional for companies (defaults to NEW), forced to SECOND_HAND for clients
        Integer stock,
        String imageUrl
) {}

