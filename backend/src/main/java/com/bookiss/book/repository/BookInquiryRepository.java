package com.bookiss.book.repository;

import com.bookiss.book.model.book.BookInquiryModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookInquiryRepository extends JpaRepository<BookInquiryModel, Long> {
    // Inquiries received by a seller for their listed books
    List<BookInquiryModel> findByBookClientIdOrderByCreatedAtDesc(Long sellerId);
    // Inquiries sent by a buyer
    List<BookInquiryModel> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);
}
