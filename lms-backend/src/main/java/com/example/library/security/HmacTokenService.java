package com.example.library.security;

import com.example.library.domain.Role;
import com.example.library.domain.User;
import com.example.library.service.TokenService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class HmacTokenService implements TokenService {

    private static final String HMAC_ALGO = "HmacSHA256";
    private static final Base64.Encoder B64_URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64_URL_DECODER = Base64.getUrlDecoder();

    private final byte[] secretKey;
    private final long expirationSeconds;

    public HmacTokenService(
            @Value("${app.security.token-secret:change-this-secret-in-prod-at-least-32-chars}") String secret,
            @Value("${app.security.token-expiration-seconds:86400}") long expirationSeconds
    ) {
        this.secretKey = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationSeconds = expirationSeconds;
    }

    @Override
    public String generateToken(User user) {
        long expiresAt = Instant.now().plusSeconds(expirationSeconds).getEpochSecond();
        String payload = user.getUsername() + ":" + user.getRole().name() + ":" + expiresAt;
        String encodedPayload = B64_URL_ENCODER.encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        String signature = sign(encodedPayload);
        return encodedPayload + "." + signature;
    }

    @Override
    public String extractUsername(String token) {
        String payload = parseAndVerifyPayload(token);
        if (payload == null) {
            return null;
        }
        String[] parts = payload.split(":", 3);
        return parts.length == 3 ? parts[0] : null;
    }

    @Override
    public boolean isTokenValid(String token) {
        return parseAndVerifyPayload(token) != null;
    }

    public Role extractRole(String token) {
        String payload = parseAndVerifyPayload(token);
        if (payload == null) {
            return null;
        }
        String[] parts = payload.split(":", 3);
        if (parts.length != 3) {
            return null;
        }
        try {
            return Role.valueOf(parts[1]);
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private String parseAndVerifyPayload(String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        String[] segments = token.split("\\.");
        if (segments.length != 2) {
            return null;
        }
        String encodedPayload = segments[0];
        String providedSig = segments[1];

        String expectedSig = sign(encodedPayload);
        if (!MessageDigest.isEqual(
                expectedSig.getBytes(StandardCharsets.UTF_8),
                providedSig.getBytes(StandardCharsets.UTF_8)
        )) {
            return null;
        }

        String decodedPayload;
        try {
            decodedPayload = new String(B64_URL_DECODER.decode(encodedPayload), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            return null;
        }

        String[] parts = decodedPayload.split(":", 3);
        if (parts.length != 3) {
            return null;
        }

        long expiresAt;
        try {
            expiresAt = Long.parseLong(parts[2]);
        } catch (NumberFormatException ex) {
            return null;
        }

        if (Instant.now().getEpochSecond() > expiresAt) {
            return null;
        }

        return decodedPayload;
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGO);
            mac.init(new SecretKeySpec(secretKey, HMAC_ALGO));
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return B64_URL_ENCODER.encodeToString(rawHmac);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign token", ex);
        }
    }
}