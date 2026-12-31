package com.bookish.book.model.book;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(
        name = "book_reports",
        uniqueConstraints = @UniqueConstraint(columnNames = {"book_id","reporter_email"})
)
public class BookReportModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "book_id", nullable = false)
    private BookModel book;

    @Column(name = "reporter_email", nullable = false)
    private String reporterEmail;

    @Column(nullable = false, length = 100)
    private String reason;

    @Column(length = 500)
    private String details;

    @Column(nullable = false)
    private String status = "OPEN";

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

}
