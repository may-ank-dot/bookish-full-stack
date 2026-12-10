package com.bookiss.book.repository;

import com.bookiss.book.model.book.BookModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookRepository extends JpaRepository<BookModel, Long> {

    @Query("""
        SELECT b FROM BookModel b
        WHERE b.stock > 0
          AND (:city IS NULL OR LOWER(b.city) = LOWER(:city))
          AND (:zip IS NULL OR b.zip = :zip)
          AND (:category IS NULL OR LOWER(b.category) = LOWER(:category))
          AND (:title IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', :title, '%')))
          AND (:condition IS NULL OR UPPER(b.bookCondition) = UPPER(:condition))
        ORDER BY b.createdAt DESC
    """)
    List<BookModel> searchBooks(
            @Param("city") String city,
            @Param("zip") String zip,
            @Param("category") String category,
            @Param("title") String title,
            @Param("condition") String condition
    );

    List<BookModel> findByCompanyId(Long companyId);
    List<BookModel> findByClientId(Long clientId);
}
