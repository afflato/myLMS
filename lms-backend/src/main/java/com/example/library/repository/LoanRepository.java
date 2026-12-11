package com.example.library.repository;

import com.example.library.domain.Loan;
import com.example.library.domain.LoanStatus;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findAllByOrderByBorrowedAtDesc();

    List<Loan> findByStatusOrderByDueDateAsc(LoanStatus status);

    long countByBookIdAndStatus(Long bookId, LoanStatus status);

    boolean existsByBookIdAndStatus(Long bookId, LoanStatus status);

    @Query("""
            SELECT l FROM Loan l
            JOIN FETCH l.book
            JOIN FETCH l.issuedBy
            LEFT JOIN FETCH l.returnedBy
            WHERE (:status IS NULL OR l.status = :status)
              AND (:overdueOnly = false OR (l.status = com.example.library.domain.LoanStatus.ACTIVE AND l.dueDate < :today))
            ORDER BY l.dueDate ASC, l.id DESC
            """)
    List<Loan> findLoansWithDetails(
            @Param("status") LoanStatus status,
            @Param("overdueOnly") boolean overdueOnly,
            @Param("today") LocalDate today
    );
}