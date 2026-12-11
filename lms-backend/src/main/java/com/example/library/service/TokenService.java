package com.example.library.service;

import com.example.library.domain.User;

public interface TokenService {
    String generateToken(User user);
    String extractUsername(String token);
    boolean isTokenValid(String token);
}