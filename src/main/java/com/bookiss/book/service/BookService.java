package com.bookiss.book.service;

import com.bookiss.book.dto.book.BookRequest;
import com.bookiss.book.dto.book.BookResponse;
import com.bookiss.book.model.book.BookModel;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.model.company.CompanyModel;
import com.bookiss.book.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;

    // Browse & filter books by area, category, title, and condition
    public List<BookResponse> filterBooks(String city, String zip, String category, String title, String condition) {
        return bookRepository.searchBooks(city, zip, category, title, condition)
                .stream()
                .map(BookResponse::fromEntity)
                .toList();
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
        if (client.getCity() == null || client.getZip() == null) {
            throw new IllegalArgumentException("Please update your city and zip in your profile before listing a book.");
        }

        BookModel book = new BookModel();
        book.setTitle(request.title());
        book.setAuthor(request.author());
        book.setCategory(request.category());
        book.setDescription(request.description());
        book.setPrice(request.price());
        book.setBookCondition("SECOND_HAND");
        book.setStock(request.stock() != null ? request.stock() : 1);
        book.setImageUrl(request.imageUrl());
        book.setCity(client.getCity());
        book.setZip(client.getZip());
        book.setClient(client);

        return BookResponse.fromEntity(bookRepository.save(book));
    }

    // Company/Brand lists a book in their area
    @Transactional
    public BookResponse addBookByCompany(CompanyModel company, BookRequest request) {
        BookModel book = new BookModel();
        book.setTitle(request.title());
        book.setAuthor(request.author());
        book.setCategory(request.category());
        book.setDescription(request.description());
        book.setPrice(request.price());
        book.setBookCondition(request.bookCondition() != null ? request.bookCondition() : "NEW");
        book.setStock(request.stock() != null ? request.stock() : 1);
        book.setImageUrl(request.imageUrl());
        book.setCity(company.getCity());
        book.setZip(company.getZip());
        book.setCompany(company);

        return BookResponse.fromEntity(bookRepository.save(book));
    }
}

