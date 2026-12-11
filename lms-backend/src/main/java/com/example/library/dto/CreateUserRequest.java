package com.example.library.dto;

import com.example.library.domain.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank @Size(min = 3, max = 50) String username,
        @NotBlank @Size(max = 120) String fullName,
        @NotBlank @Size(min = 6, max = 100) String password,
        @NotNull Role role
) {}