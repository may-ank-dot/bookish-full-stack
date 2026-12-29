package com.bookish.book.controller;

import com.bookish.book.dto.book.BookRequest;
import com.bookish.book.dto.book.BookResponse;
import com.bookish.book.model.client.ClientModel;
import com.bookish.book.model.company.CompanyModel;
import com.bookish.book.service.BookService;
import com.bookish.book.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
@EnableMethodSecurity // To PreAuthorize to work
public class BookController {

    private final BookService bookService;
    private final FileStorageService fileStorageService;

    // Public: Filter books by area (city/zip), category, name (title), or condition (NEW / SECOND_HAND)
    @GetMapping
    public ResponseEntity<Page<BookResponse>> getBooks(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String locality,
            @RequestParam(required = false) String zip,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String condition,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "newest") String sortBy
    ) {
        return ResponseEntity.ok(
                bookService.
                        filterBooks(
                                city, locality, zip, category, title, condition,
                                minPrice, maxPrice, page, size, sortBy
                        ));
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

    @GetMapping("my-listings")
    @PreAuthorize("hasAnyRole('COMPANY','CLIENT')")
    public ResponseEntity<List<BookResponse>> getMyListings(
            @AuthenticationPrincipal UserDetails currentUser
    ) {
        return ResponseEntity.ok(bookService.getMyListings(currentUser));
    }

    @PutMapping("{id}")
    @PreAuthorize("hasAnyRole('COMPANY', 'CLIENT'")
    public ResponseEntity<?> updateBook(
            @AuthenticationPrincipal UserDetails currentUser,
            @PathVariable Long id,
            @RequestBody BookRequest request
    ) {
        try {
            return ResponseEntity.ok(bookService.updateBook(id,currentUser,request));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(Map.of("error",e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/sold")
    @PreAuthorize("hasAnyRole('COMPANY','CLIENT')")
    public ResponseEntity<?> markBookAsSold(
            @AuthenticationPrincipal UserDetails currentUser,
            @PathVariable Long id
    ) {
       try {
           return  ResponseEntity.ok(bookService.markAsSold(id,currentUser));
       } catch (SecurityException e) {
           return ResponseEntity.status(403).body(Map.of("error",e.getMessage()));
       }  catch (IllegalArgumentException e) {
           return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
       }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('COMPANY','CLIENT')")
    public ResponseEntity<?> deleteBook(
            @AuthenticationPrincipal UserDetails currentUser,
            @PathVariable Long id
    ) {
        try {
            bookService.deleteBook(id,currentUser);
            return ResponseEntity.ok().body(Map.of("message", "Book has been deleted"));
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(Map.of("error",e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/upload-image")
    @PreAuthorize("hasAnyRole('COMPANY','CLIENT')")
    public ResponseEntity<?> uploadBookImage(
        @RequestParam("file")MultipartFile file
    ) {
        try {
            String secureUrl = fileStorageService.storeImage(file);
            return ResponseEntity.ok(Map.of("imageUrl", secureUrl));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
