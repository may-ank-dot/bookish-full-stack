package com.bookish.book.controller;

import com.bookish.book.dto.book.ReportRequest;
import com.bookish.book.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/reports")
@PreAuthorize("hasAnyRole('CLIENT', 'COMPANY')")
public class ReportController {

    private final ReportService reportService;

    @PostMapping("/{bookId}")
    public ResponseEntity<Map<String, String>> reportListing(
            @PathVariable Long bookId,
            @AuthenticationPrincipal UserDetails currentUser,
            @Valid @RequestBody ReportRequest  request
    ) {
        reportService.reportBook(bookId, currentUser.getUsername(), request);
        return ResponseEntity.ok().body(Map.of("message", "Thank you. Your report has been submitted for review."));
    }
}
