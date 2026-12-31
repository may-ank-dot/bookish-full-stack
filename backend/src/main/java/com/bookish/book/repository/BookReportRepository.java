package com.bookish.book.repository;

import com.bookish.book.model.book.BookReportModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookReportRepository extends JpaRepository<BookReportModel, Long> {

    boolean existsByBookIdAndReporterEmail(Long bookId, String reporterEmail);

    List<BookReportModel> findByStatusOrderByCreatedAtDesc(String status);

    List<BookReportModel> findAllByOrderByCreatedAtDesc();

}