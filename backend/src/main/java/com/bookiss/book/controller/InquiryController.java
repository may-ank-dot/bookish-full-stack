package com.bookiss.book.controller;

import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.service.InquiryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inquiries")
@PreAuthorize("hasRole('CLIENT')")
@RequiredArgsConstructor
public class InquiryController {

    private final InquiryService inquiryService;

    // Buyer sends an inquiry without seeing the seller's phone number
    @PostMapping("/{bookId}")
    public ResponseEntity<?> sendInquiry(
            @PathVariable Long bookId,
            @AuthenticationPrincipal ClientModel buyer,
            @RequestBody(required = false) Map<String, String> body
    ) {
        try {
            String message = body != null ? body.get("message") : null;
            inquiryService.sendInquiry(bookId, buyer, message);
            return ResponseEntity.ok(Map.of("message", "Request sent to seller!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Seller views incoming buy requests for their second-hand books
    @GetMapping("/received")
    public ResponseEntity<List<Map<String, Object>>> getReceivedInquiries(
            @AuthenticationPrincipal ClientModel seller
    ) {
        return ResponseEntity.ok(inquiryService.getReceivedInquiries(seller));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> respondToInquiry(
            @PathVariable Long id,
            @AuthenticationPrincipal ClientModel seller,
            @RequestBody Map<String, String> body
    ) {
        try {
            String status = body.get("status");
            if (status == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Status is required"));
            }
            inquiryService.updateInquiryStatus(id, seller, status);
            return ResponseEntity.ok(Map.of("message", "Inquiry marked as " + status.toUpperCase()));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/sent")
    public ResponseEntity<List<Map<String, Object>>> getSentInquiries(
            @AuthenticationPrincipal ClientModel buyer
    ) {
        return ResponseEntity.ok(inquiryService.getSentInquiries(buyer));
    }


}
