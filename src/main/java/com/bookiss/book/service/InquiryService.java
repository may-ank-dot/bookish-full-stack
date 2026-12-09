package com.bookiss.book.service;

import com.bookiss.book.model.book.BookInquiryModel;
import com.bookiss.book.model.book.BookModel;
import com.bookiss.book.model.client.ClientModel;
import com.bookiss.book.repository.BookInquiryRepository;
import com.bookiss.book.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InquiryService {

    private final BookInquiryRepository inquiryRepository;
    private final BookRepository bookRepository;

    @Transactional
    public void sendInquiry(Long bookId, ClientModel buyer, String customMessage) {
        BookModel book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));

        if (book.getClient() != null && book.getClient().getId().equals(buyer.getId())) {
            throw new IllegalArgumentException("You cannot send an inquiry on your own book");
        }

        String message = (customMessage != null && !customMessage.isBlank())
                ? customMessage
                : "Hi, I want to buy this book!";

        BookInquiryModel inquiry = new BookInquiryModel();
        inquiry.setBook(book);
        inquiry.setBuyer(buyer);
        inquiry.setMessage(message);
        inquiryRepository.save(inquiry);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getReceivedInquiries(ClientModel seller) {
        return inquiryRepository.findByBookClientIdOrderByCreatedAtDesc(seller.getId())
                .stream()
                .map(inq -> Map.<String, Object>of(
                        "id", (Object) inq.getId(),
                        "bookTitle", inq.getBook().getTitle(),
                        "bookPrice", inq.getBook().getPrice(),
                        "buyerName", inq.getBuyer().getFirstName() + " " + inq.getBuyer().getLastName(),
                        "buyerCity", inq.getBuyer().getCity() != null ? inq.getBuyer().getCity() : "",
                        "message", inq.getMessage(),
                        "status", inq.getStatus(),
                        "createdAt", inq.getCreatedAt()
                ))
                .toList();
    }

    // Add this method inside InquiryService.java
    @Transactional
    public void updateInquiryStatus(Long inquiryId, ClientModel seller, String status) {
        BookInquiryModel inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new IllegalArgumentException("Inquiry not found"));

        if (inquiry.getBook().getClient() == null ||
                !inquiry.getBook().getClient().getId().equals(seller.getId())) {
            throw new SecurityException("You are not authorized to respond to this inquiry");
        }

        String normalizedStatus = status.toUpperCase();
        if (!normalizedStatus.equals("ACCEPTED") && !normalizedStatus.equals("REJECTED")) {
            throw new IllegalArgumentException("Status must be ACCEPTED or REJECTED");
        }

        inquiry.setStatus(normalizedStatus);
        inquiryRepository.save(inquiry);
    }

}
