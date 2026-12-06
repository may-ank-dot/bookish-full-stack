package com.bookiss.book.controller;

import com.bookiss.book.dto.book.BookRequest;
import com.bookiss.book.dto.book.BookResponse;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.model.company.CompanyModel;
import com.bookiss.book.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

        import java.util.List;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    // Public: Filter books by area (city/zip), category, name (title), or condition (NEW / SECOND_HAND)
    @GetMapping
    public ResponseEntity<List<BookResponse>> getBooks(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String zip,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String condition
    ) {
        return ResponseEntity.ok(bookService.filterBooks(city, zip, category, title, condition));
    }

    // Public: Get all books from a specific local brand/store
    @GetMapping("/company/{companyId}")
    public ResponseEntity<List<BookResponse>> getBooksByCompany(@PathVariable Long companyId) {
        return ResponseEntity.ok(bookService.getBooksByCompany(companyId));
    }

    // Client endpoint: List a second-hand book for sale
    @PostMapping("/client/sell")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<BookResponse> sellSecondHandBook(
            @AuthenticationPrincipal ClientModel client,
            @RequestBody BookRequest request
    ) {
        return ResponseEntity.ok(bookService.addSecondHandBookByClient(client, request));
    }

    // Company endpoint: Add inventory to local store
    @PostMapping("/company/add")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<BookResponse> addCompanyBook(
            @AuthenticationPrincipal CompanyModel company,
            @RequestBody BookRequest request
    ) {
        return ResponseEntity.ok(bookService.addBookByCompany(company, request));
    }
}
