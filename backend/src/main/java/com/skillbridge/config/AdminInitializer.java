package com.skillbridge.config;

import com.skillbridge.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@org.springframework.context.annotation.Profile("!prod")
@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository users;

    public AdminInitializer(UserRepository users) {
        this.users = users;
    }

    @Override
    public void run(String... args) {
        String email = System.getenv("ADMIN_EMAIL");

        if (email == null || email.isBlank()) {
            return;
        }

        users.findByEmail(email.trim().toLowerCase(java.util.Locale.ROOT))
            .ifPresent(user -> {
                if (!"ADMIN".equals(user.getRole())) {
                    user.setRole("ADMIN");
                    users.save(user);
                }
            });
    }
}