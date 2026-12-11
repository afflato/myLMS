package com.example.library.dto;

import java.time.Instant;

public record BookResponse(
        Long id,
        String isbn,
        String title,
        String author,
        String category,
        Integer publicationYear,
        int totalCopies,
        int availableCopies,
        Instant createdAt,
        Instant updatedAt
) {}