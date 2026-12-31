package com.bookish.book.controller;

import com.bookish.book.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {


    private final ReportService reportService;

    @GetMapping("/reports")
    public ResponseEntity<List<Map<String, Object>>> getAllReports(
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(reportService.getReports(status));
    }

    // 2. Resolve a report: {"action": "HIDE_BOOK"} or {"action": "DISMISS"}
    @PatchMapping("/reports/{reportId}")
    public ResponseEntity<Map<String, String>> moderateReport(
            @PathVariable Long reportId,
            @RequestBody Map<String, String> body
    ) {
        String action = body.get("action");
        if (action == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Action is required (HIDE_BOOK or DISMISS)"));
        }
        reportService.moderateReport(reportId, action);
        return ResponseEntity.ok(Map.of("message", "Report updated: " + action.toUpperCase()));
    }
    @PatchMapping("/books/{bookId}/visibility")
    public ResponseEntity<Map<String, String>> toggleBookVisibility(
            @PathVariable Long bookId,
            @RequestParam boolean hidden
    ) {
        reportService.setBookVisibility(bookId, hidden);
        return ResponseEntity.ok(Map.of("message", hidden ? "Book hidden from public" : "Book restored"));
    }
}
