package com.example.library.dto;

import com.example.library.domain.LoanStatus;
import java.time.Instant;
import java.time.LocalDate;

public record LoanResponse(
        Long id,
        Long bookId,
        String bookIsbn,
        String bookTitle,
        String memberName,
        String memberEmail,
        String memberPhone,
        LoanStatus status,
        boolean overdue,
        Instant borrowedAt,
        LocalDate dueDate,
        Instant returnedAt,
        String issuedByUsername,
        String returnedByUsername
) {}