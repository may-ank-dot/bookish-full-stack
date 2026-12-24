package com.bookiss.book.dto.book;

import com.bookiss.book.model.book.BookModel;
import java.math.BigDecimal;
import java.util.List;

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
        List<String> imageUrls,
        String sellerType,
        String sellerName,
        String sellerPhone,
        String sellerLocality,
        String sellerAddress,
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
                book.getImageUrls(),
                isCompany ? "COMPANY" : "CLIENT",
                isCompany ? book.getCompany().getBrandName()
                        : book.getClient().getFirstName() + " " + book.getClient().getLastName(),
                // ONLY expose phone number for verified businesses (Companies), NEVER for normal Clients
                isCompany ? book.getCompany().getPhone() : null,
                // Only show general city/zip for Clients, full street address for Companies
                isCompany ? book.getCompany().getLocality() : book.getClient().getLocality(),
                isCompany ? book.getCompany().getAddress() : book.getCity() + " (" + book.getZip() + ")",
                isCompany ? book.getCompany().getId() : book.getClient().getId()
        );
    }
}
