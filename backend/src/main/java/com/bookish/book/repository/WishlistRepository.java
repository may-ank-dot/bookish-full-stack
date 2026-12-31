package com.bookish.book.repository;

import com.bookish.book.model.book.WishlistModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Set;

public interface WishlistRepository extends JpaRepository<WishlistModel, Long> {

    List<WishlistModel> findByClientIdOrderBySavedAtDesc(Long bookId);

    boolean existsByClientIdAndBookId(Long clientId, Long bookId);

    void deleteByClientIdAndBookId(Long clientId, Long bookId);

    @Query("SELECT w.book.id FROM WishlistModel w WHERE w.client.id = :clientId")
    Set<Long> findBookIdsByClientId(@Param("clientId") Long clientId);
}
