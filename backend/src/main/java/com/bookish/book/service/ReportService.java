package com.bookish.book.service;

import com.bookish.book.dto.book.ReportRequest;
import com.bookish.book.model.book.BookModel;
import com.bookish.book.model.book.BookReportModel;
import com.bookish.book.repository.BookReportRepository;
import com.bookish.book.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final BookReportRepository reportRepository;
    private final BookRepository bookRepository;

    @Transactional
    public void reportBook(Long bookId, String reporterEmail, ReportRequest request) {
        if (reportRepository.existsByBookIdAndReporterEmail(bookId, reporterEmail)) {
            throw new IllegalArgumentException("You have already reported this book.");
        }

        BookModel book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));

        BookReportModel report = new BookReportModel();
        report.setBook(book);
        report.setReporterEmail(reporterEmail);
        report.setReason(request.reason().toUpperCase());
        report.setDetails(request.details());
        reportRepository.save(report);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getReports(String status) {
        List<BookReportModel> reports = (status != null && !status.isBlank())
                ? reportRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase())
                : reportRepository.findAllByOrderByCreatedAtDesc();

        return reports.stream().map(r -> {
            Map<String, Object> map = new HashMap<>();
            map.put("reportId", r.getId());
            map.put("bookId", r.getBook().getId());
            map.put("bookTitle", r.getBook().getTitle());
            map.put("bookHidden", r.getBook().isHidden());
            map.put("reporterEmail", r.getReporterEmail());
            map.put("reason", r.getReason());
            map.put("details", r.getDetails());
            map.put("status", r.getStatus());
            map.put("createdAt", r.getCreatedAt());
            return map;
        }).toList();
    }

    @Transactional
    public void moderateReport(Long reportId, String action) {
        BookReportModel report = reportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException("Report not found"));

        if ("HIDE_BOOK".equalsIgnoreCase(action)) {
            BookModel book = report.getBook();
            book.setHidden(true);
            bookRepository.save(book);
            report.setStatus("RESOLVED_HIDDEN");
        } else if ("DISMISS".equalsIgnoreCase(action)) {
            report.setStatus("DISMISSED");
        } else {
            throw new IllegalArgumentException("Action must be HIDE_BOOK or DISMISS");
        }

        reportRepository.save(report);
    }

    @Transactional
    public void setBookVisibility(Long bookId, boolean hidden) {
        BookModel book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));
        book.setHidden(hidden);
        bookRepository.save(book);
    }
}
