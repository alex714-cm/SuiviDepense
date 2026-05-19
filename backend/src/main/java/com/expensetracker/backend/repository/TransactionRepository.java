package com.expensetracker.backend.repository;

import com.expensetracker.backend.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Page<Transaction> findByUserId(Long userId, Pageable pageable);
    Page<Transaction> findByUserIdAndDateBetween(Long userId, java.time.LocalDate startDate, java.time.LocalDate endDate, Pageable pageable);
    List<Transaction> findByUserIdOrderByDateAsc(Long userId);
    List<Transaction> findByUserIdAndDateBetweenOrderByDateAsc(Long userId, java.time.LocalDate startDate, java.time.LocalDate endDate);
    List<Transaction> findByCategoryId(Long categoryId);
    void deleteByUserId(Long userId);

    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId AND (LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.category.name) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Transaction> searchByUserIdAndQuery(@Param("userId") Long userId, @Param("search") String search, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE LOWER(t.user.username) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.category.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Transaction> searchAllTransactions(@Param("search") String search, Pageable pageable);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.category.type = :type")
    java.math.BigDecimal sumAmountByActionType(@Param("type") String type);

    @Query("SELECT t.category.name, SUM(t.amount) FROM Transaction t WHERE t.category.type = :type GROUP BY t.category.name")
    List<Object[]> sumAmountByCategoryAndType(@Param("type") String type);
}
