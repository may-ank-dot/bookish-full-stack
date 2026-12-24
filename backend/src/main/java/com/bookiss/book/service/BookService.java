package com.bookiss.book.service;

import com.bookiss.book.dto.book.BookRequest;
import com.bookiss.book.dto.book.BookResponse;
import com.bookiss.book.model.book.BookModel;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.model.company.CompanyModel;
import com.bookiss.book.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;

    // Browse & filter books by area, category, title, and condition
    public Page<BookResponse> filterBooks(
            String city,
            String locality,
            String zip,
            String category,
            String title,
            String condition,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sortBy
    ) {
        Sort sort = switch (sortBy != null ? sortBy.toLowerCase() : "newest") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            default -> Sort.by(Sort.Direction.ASC, "createdAt");
        };

        int safeSize = Math.min(Math.max(size,1),50);
        Pageable pageable = PageRequest.of(Math.max(page,0), safeSize, sort);

        return bookRepository.searchBooks(
                city, locality, zip, category, title, condition, minPrice, maxPrice, pageable
        ).map(BookResponse::fromEntity);
    }

    // Get all books sold by a specific local company/brand
    public List<BookResponse> getBooksByCompany(Long companyId) {
        return bookRepository.findByCompanyId(companyId)
                .stream()
                .map(BookResponse::fromEntity)
                .toList();
    }

    // Client lists a second-hand book in their area
    @Transactional
    public BookResponse addSecondHandBookByClient(ClientModel client, BookRequest request) {
        if (client.getCity() == null || client.getZip() == null || client.getLocality() == null) {
            throw new IllegalArgumentException("Please update your city, zip, and locality in your profile before listing a book.");
        }
        if(request.imageUrls() == null || request.imageUrls().size() < 3 || request.imageUrls().size() > 5) {
            throw new IllegalArgumentException("Please upload at least 3 and at most 5 images as imageUrls.");
        }

        BookModel book = getBookModel(client, request);

        return BookResponse.fromEntity(bookRepository.save(book));
    }
    // helper
    private static @NonNull BookModel getBookModel(ClientModel client, BookRequest request) {
        BookModel book = new BookModel();
        book.setTitle(request.title());
        book.setAuthor(request.author());
        book.setCategory(request.category());
        book.setDescription(request.description());
        book.setPrice(request.price());
        book.setBookCondition("SECOND_HAND");
        book.setStock(request.stock() != null ? request.stock() : 1);
        book.setImageUrls(request.imageUrls());
        book.setCity(client.getCity());
        book.setZip(client.getZip());
        book.setLocality(client.getLocality());
        book.setClient(client);
        return book;
    }

    // Company/Brand lists a book in their area
    @Transactional
    public BookResponse addBookByCompany(CompanyModel company, BookRequest request) {
        BookModel book = new BookModel();
        book.setTitle(request.title());
        book.setAuthor(request.author());
        book.setCategory(request.category());
        book.setLocality(company.getLocality());
        book.setDescription(request.description());
        book.setPrice(request.price());
        book.setBookCondition(request.bookCondition() != null ? request.bookCondition() : "NEW");
        book.setStock(request.stock() != null ? request.stock() : 1);
        book.setImageUrls(request.imageUrls());
        book.setCity(company.getCity());
        book.setZip(company.getZip());
        book.setCompany(company);

        return BookResponse.fromEntity(bookRepository.save(book));
    }

    public List<BookResponse> getMyListings(UserDetails currentUser) {
        List<BookModel> books;
        if(currentUser instanceof ClientModel client) {
            books = bookRepository.findByClientId(client.getId());
        } else if(currentUser instanceof CompanyModel company) {
            books = bookRepository.findByCompanyId(company.getId());
        } else {
            throw new IllegalArgumentException("Unsupported user type");
        }
        return books.stream()
                .map(BookResponse::fromEntity)
                .toList();
    }

    @Transactional
    public BookResponse updateBook(Long bookId, UserDetails currentUser, BookRequest request) {
        BookModel book = getOwnedBookOrThrow(bookId, currentUser);
        if(request.title() != null) book.setTitle(request.title());
        if(request.description() != null) book.setDescription(request.description());
        if(request.price() != null) book.setPrice(request.price());
        if(request.bookCondition() != null) book.setBookCondition(request.bookCondition());
        if(request.stock() != null) book.setStock(request.stock());
        if(request.imageUrls() != null) book.setImageUrls(request.imageUrls());
        if(request.category() != null) book.setCategory(request.category());

        return BookResponse.fromEntity(bookRepository.save(book));
    }

    @Transactional
    public BookResponse markAsSold(Long bookId, UserDetails currentUser) {
        BookModel book = getOwnedBookOrThrow(bookId,currentUser);
        book.setStock(0);
        return BookResponse.fromEntity(bookRepository.save(book));
    }

    @Transactional
    public void deleteBook(Long bookId, UserDetails currentUser) {
        BookModel book = getOwnedBookOrThrow(bookId,currentUser);
        bookRepository.delete(book);
    }
    // Helper method to verify loggedIn user owns the book
    private BookModel getOwnedBookOrThrow(Long bookId, UserDetails currentUser) {
        BookModel book = bookRepository.findById(bookId)
                .orElseThrow(
                        () -> new IllegalArgumentException("Book with id " + bookId + " not found.")
                );

        boolean isOwner = false;
        if(currentUser instanceof ClientModel client) {
            isOwner = book.getClient().getId().equals(client.getId());
        } else if(currentUser instanceof CompanyModel company) {
            isOwner = book.getCompany().getId().equals(company.getId());
        }
        if(!isOwner) {
            throw new SecurityException("You are not allowed to modify or delete this book.");
        }
        return book;
    }
}

