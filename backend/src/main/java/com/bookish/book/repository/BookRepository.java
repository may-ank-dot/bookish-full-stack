package com.bookish.book.repository;

import com.bookish.book.model.book.BookModel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface BookRepository extends JpaRepository<BookModel, Long> {

    @Query("""
        SELECT b FROM BookModel b
        WHERE b.stock > 0
          AND b.hidden = false
          AND (:city IS NULL OR LOWER(b.city) = LOWER(:city))
          AND (:locality IS NULL OR LOWER(b.locality) LIKE LOWER(CONCAT('%',:locality, '%')))
          AND (:zip IS NULL OR b.zip = :zip)
          AND (:category IS NULL OR LOWER(b.category) = LOWER(:category))
          AND (:title IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', :title, '%')))
          AND (:condition IS NULL OR UPPER(b.bookCondition) = UPPER(:condition))
          AND (:minPrice IS NULL OR b.price >= :minPrice)
          AND (:maxPrice IS NULL OR b.price >= :maxPrice)
        ORDER BY b.createdAt DESC
    """)
    Page<BookModel> searchBooks(
            @Param("city") String city,
            @Param("locality") String locality,
            @Param("zip") String zip,
            @Param("category") String category,
            @Param("title") String title,
            @Param("condition") String condition,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable pageable
    );

    List<BookModel> findByCompanyId(Long companyId);
    List<BookModel> findByClientId(Long clientId);
}
