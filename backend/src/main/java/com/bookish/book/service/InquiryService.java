package com.bookish.book.service;

import com.bookish.book.model.book.BookInquiryModel;
import com.bookish.book.model.book.BookModel;
import com.bookish.book.model.client.ClientModel;
import com.bookish.book.repository.BookInquiryRepository;
import com.bookish.book.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InquiryService {

    private final BookInquiryRepository inquiryRepository;
    private final BookRepository bookRepository;
    private final EmailService emailService;

    @Transactional
    public void sendInquiry(Long bookId, ClientModel buyer, String customMessage) {
        BookModel book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));

        BookInquiryModel inquiry = getBookInquiryModel(buyer, customMessage, book);

        inquiryRepository.save(inquiry);

        if(book.getClient() != null){
            emailService.sendNewInquiryAlert(
                    book.getClient().getEmail(),
                    book.getClient().getFirstName(),
                    buyer.getFirstName() + " " + buyer.getLastName(),
                    book.getTitle(),
                    customMessage
            );
        }
    }

    private static @NonNull BookInquiryModel getBookInquiryModel(ClientModel buyer, String customMessage, BookModel book) {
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
        return inquiry;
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

        emailService.sendInquiryStatusUpdate(
                inquiry.getBuyer().getEmail(),
                inquiry.getBuyer().getFirstName(),
                seller.getFirstName() + " " + seller.getFirstName(),
                inquiry.getBook().getTitle(),
                normalizedStatus
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSentInquiries(ClientModel buyer) {
        return inquiryRepository.findByBuyerIdOrderByCreatedAtDesc(buyer.getId())
                .stream()
                .map( inq -> {
                    boolean isAccepted = inq.getStatus().equalsIgnoreCase("ACCEPTED");
                    ClientModel seller = inq.getBook().getClient();

                    Map<String, Object> dto = new HashMap<>();
                    dto.put("id", inq.getId());
                    dto.put("bookId", inq.getBook().getId());
                    dto.put("bookTitle", inq.getBook().getTitle());
                    dto.put("bookPrice", inq.getBook().getPrice());
                    dto.put("sellerName", seller != null
                            ? seller.getFirstName() + " " + seller.getLastName()
                            : inq.getBook().getCompany().getBrandName());
                    dto.put("sellerCity", inq.getBook().getCity());
                    // Privacy guard: reveal phone ONLY after seller accepts
                    dto.put("sellerPhone", isAccepted && seller != null ? seller.getPhone() : null);
                    dto.put("message", inq.getMessage());
                    dto.put("status", inq.getStatus());
                    dto.put("createdAt", inq.getCreatedAt());
                    return dto;
                })
                .toList();
    }

}
