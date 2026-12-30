
package com.PACS.pacs_backend.config;

import com.PACS.pacs_backend.entity.LoginEntity;
import com.PACS.pacs_backend.repository.LoginRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initializeUser(
            LoginRepository repository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            String password =
                    System.getenv("PACS_TEST_PASSWORD");

            if (password == null || password.isBlank()) {
                System.out.println("Test password not configured.");
                return;
            }

            if (repository.findByUsername("admin").isEmpty()) {

                LoginEntity user = new LoginEntity();

                user.setUsername("admin");
                user.setPassword(
                        passwordEncoder.encode(password));

                repository.save(user);

                System.out.println("Test user created successfully.");

            } else {
                System.out.println("Test user already exists.");
            }
        };
    }
}
