package com.bookish.book.model.book;

import com.bookish.book.model.client.ClientModel;
import com.bookish.book.model.company.CompanyModel;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "books")
public class BookModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String author;

    @Column(nullable = false)
    private String category; // e.g., "Fiction", "Engineering", "Competitive Exams"

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(nullable = false)
    private String bookCondition; // "NEW" or "SECOND_HAND"

    @Column(nullable = false)
    private Integer stock = 1;

    // Location copied from the seller (Client or Company) for fast area filtering
    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String zip;

    @Column(nullable = false)
    private String locality;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name="book_images", joinColumns = @JoinColumn(name="book_id"))
    @Column(name = "image_url", nullable = false)
    private List<String> imageUrls = new ArrayList<>();

    // Either company OR client will be populated depending on who listed the book
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private CompanyModel company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private ClientModel client;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private boolean hidden = false;

    @PrePersist
    protected void onCreate() { this.createdAt = Instant.now(); }

}
