package com.example.library.dto;

import com.example.library.domain.Role;
import java.time.Instant;

public record UserResponse(
        Long id,
        String username,
        String fullName,
        Role role,
        boolean active,
        Instant createdAt
) {}