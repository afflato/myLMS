package com.example.library.config;

import com.example.library.domain.Role;
import com.example.library.domain.User;
import com.example.library.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String defaultStaffPassword;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.security.seed-default-password:ChangeMe@123}") String defaultStaffPassword
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.defaultStaffPassword = defaultStaffPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        userRepository.findByUsername("admin").ifPresentOrElse(
                existing -> {
                    if (existing.getPasswordHash() == null || existing.getPasswordHash().isBlank()) {
                        existing.setPasswordHash(passwordEncoder.encode(defaultStaffPassword));
                    }
                },
                () -> {
                    User admin = new User();
                    admin.setUsername("admin");
                    admin.setFullName("System Administrator");
                    admin.setPasswordHash(passwordEncoder.encode(defaultStaffPassword));
                    admin.setRole(Role.ROLE_ADMIN);
                    admin.setActive(true);
                    userRepository.save(admin);
                }
        );
    }
}