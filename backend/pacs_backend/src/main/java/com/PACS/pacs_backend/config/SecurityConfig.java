package com.PACS.pacs_backend.config;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(cors -> cors.configurationSource(
                        corsConfigurationSource()))

                .csrf(csrf -> csrf.disable())

                .formLogin(form -> form.disable())

                .httpBasic(basic -> basic.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth

                        .dispatcherTypeMatchers(
                                DispatcherType.ERROR
                        ).permitAll()

                        // Login API

                        .requestMatchers(
                                "/api/login"
                        ).permitAll()

                        // Department APIs - temporary testing

                        .requestMatchers(
                                "/api/saveDepartment",
                                "/api/getAllDepartments",
                                "/api/getDepartmentById/*",
                                "/api/updateDepartment/*",
                                "/api/deactivateDepartment/*",
                                "/api/deleteDepartment/*"
                        ).permitAll()

                        // Room APIs - temporary testing

                        .requestMatchers(
                                "/api/saveRoom",
                                "/api/getAllRooms",
                                "/api/getRoomById/*",
                                "/api/updateRoom/*",
                                "/api/deactivateRoom/*"
                        ).permitAll()

                        // Group APIs - temporary testing

                        .requestMatchers(
                                "/api/saveGroup",
                                "/api/getAllGroups",
                                "/api/getGroupById/*",
                                "/api/updateGroup/*",
                                "/api/deactivateGroup/*",
                                "/api/deleteGroup/*"
                        ).permitAll()

                        // Deny all other requests

                        .anyRequest().denyAll()
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173"));

        configuration.setAllowedMethods(
                List.of(
                        "POST",
                        "GET",
                        "PUT",
                        "DELETE",
                        "OPTIONS"
                ));

        configuration.setAllowedHeaders(
                List.of("Content-Type"));

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/api/**", configuration);

        return source;
    }
}