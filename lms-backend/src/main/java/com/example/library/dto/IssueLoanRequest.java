package com.example.library.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record IssueLoanRequest(
        @NotNull Long bookId,
        @NotBlank @Size(max = 120) String memberName,
        @NotBlank @Email @Size(max = 150) String memberEmail,
        @Size(max = 30) String memberPhone,
        @NotNull @FutureOrPresent LocalDate dueDate
) {}