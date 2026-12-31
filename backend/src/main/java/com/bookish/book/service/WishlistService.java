package com.bookish.book.service;

import com.bookish.book.dto.book.BookResponse;
import com.bookish.book.model.book.BookModel;
import com.bookish.book.model.book.WishlistModel;
import com.bookish.book.model.client.ClientModel;
import com.bookish.book.repository.BookRepository;
import com.bookish.book.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class WishlistService {
    private final WishlistRepository wishlistRepository;
    private final BookRepository bookRepository;

    @Transactional
    public void addToWishlist(ClientModel client, Long bookId) {
        if (wishlistRepository.existsByClientIdAndBookId(client.getId(), bookId)) {
            return;
        }

        BookModel book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found with ID: " + bookId));

        WishlistModel item = new WishlistModel();
        item.setClient(client);
        item.setBook(book);
        wishlistRepository.save(item);
    }

    @Transactional
    public void removeFromWishlist(ClientModel client, Long bookId) {
        wishlistRepository.deleteByClientIdAndBookId(client.getId(), bookId);
    }

    @Transactional(readOnly = true)
    public List<BookResponse> getSavedBooks(ClientModel client) {
        return wishlistRepository.findByClientIdOrderBySavedAtDesc(client.getId())
                .stream()
                .map(w -> BookResponse.fromEntity(w.getBook()))
                .toList();
    }

    @Transactional(readOnly = true)
    public Set<Long> getSavedBookIds(ClientModel client) {
        return wishlistRepository.findBookIdsByClientId(client.getId());
    }

}
