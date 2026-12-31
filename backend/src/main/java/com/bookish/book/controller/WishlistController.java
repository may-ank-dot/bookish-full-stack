package com.bookish.book.controller;

import com.bookish.book.dto.book.BookResponse;
import com.bookish.book.model.client.ClientModel;
import com.bookish.book.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/wishlist")
@PreAuthorize("hasRole('CLIENT')")
@RequiredArgsConstructor
public class WishlistController {
    private final WishlistService wishlistService;
    @PostMapping("/{bookId}")
    public ResponseEntity<Map<String, String>> addBookToWishlist(
            @PathVariable Long bookId,
            @AuthenticationPrincipal ClientModel client
    ) {
        wishlistService.addToWishlist(client, bookId);
        return ResponseEntity.ok(Map.of("message", "Book added to wishlist"));
    }

    @DeleteMapping("/{bookId}")
    public ResponseEntity<Map<String, String>> removeBookFromWishlist(
            @PathVariable Long bookId,
            @AuthenticationPrincipal ClientModel client
    ) {
        wishlistService.removeFromWishlist(client, bookId);
        return ResponseEntity.ok(Map.of("message", "Book removed from wishlist"));
    }

    @GetMapping
    public ResponseEntity<List<BookResponse>> getMyWishlist(
            @AuthenticationPrincipal ClientModel client
    ) {
        return ResponseEntity.ok(wishlistService.getSavedBooks(client));
    }

    // 4. Get only saved book IDs (for quick heart-icon state on browse pages)
    @GetMapping("/ids")
    public ResponseEntity<Set<Long>> getMyWishlistIds(
            @AuthenticationPrincipal ClientModel client
    ) {
        return ResponseEntity.ok(wishlistService.getSavedBookIds(client));
    }
}
