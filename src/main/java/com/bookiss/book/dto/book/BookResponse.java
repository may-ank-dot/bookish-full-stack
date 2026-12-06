package com.bookiss.book.dto.book;

import com.bookiss.book.model.book.BookModel;
import java.math.BigDecimal;

public record BookResponse(
        Long id,
        String title,
        String author,
        String category,
        String description,
        BigDecimal price,
        String bookCondition,
        Integer stock,
        String city,
        String zip,
        String imageUrl,
        String sellerType, // "COMPANY" or "CLIENT"
        String sellerName,
        Long sellerId
) {
    public static BookResponse fromEntity(BookModel book) {
        boolean isCompany = book.getCompany() != null;
        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getCategory(),
                book.getDescription(),
                book.getPrice(),
                book.getBookCondition(),
                book.getStock(),
                book.getCity(),
                book.getZip(),
                book.getImageUrl(),
                isCompany ? "COMPANY" : "CLIENT",
                isCompany ? book.getCompany().getBrandName()
                        : book.getClient().getFirstName() + " " + book.getClient().getLastName(),
                isCompany ? book.getCompany().getId() : book.getClient().getId()
        );
    }
}

