package com.example.pnj.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(request -> {
                org.springframework.web.cors.CorsConfiguration config = new org.springframework.web.cors.CorsConfiguration();
                config.setAllowedOrigins(java.util.List.of("http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://localhost:8080"));
                config.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(java.util.List.of("*"));
                config.setAllowCredentials(true);
                return config;
            }))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public: đăng nhập & đăng ký
                .requestMatchers("/api/auth/**").permitAll()
                // Cho phép công khai xem chi nhánh để phục vụ đăng ký
                .requestMatchers(HttpMethod.GET, "/api/branches/**").permitAll()
                // Thống kê: ADMIN xem tất cả, PRODUCT_MANAGER xem chi nhánh mình
                .requestMatchers("/api/statistics/**").hasAnyRole("ADMIN", "PRODUCT_MANAGER")
                // Xem danh mục, chất liệu, sản phẩm: TẤT CẢ
                .requestMatchers(HttpMethod.GET, "/api/categories/**", "/api/materials/**", "/api/products/**")
                    .hasAnyRole("ADMIN", "PRODUCT_MANAGER", "SALE_STAFF")
                // Quản lý danh mục, chất liệu: ADMIN + PRODUCT_MANAGER
                .requestMatchers("/api/categories/**", "/api/materials/**")
                    .hasAnyRole("ADMIN", "PRODUCT_MANAGER")
                // Quản lý sản phẩm, ảnh: ADMIN + PRODUCT_MANAGER
                .requestMatchers("/api/products/**").hasAnyRole("ADMIN", "PRODUCT_MANAGER")
                // Tồn kho: ADMIN + PRODUCT_MANAGER (đọc) + SALE_STAFF (đọc)
                .requestMatchers(HttpMethod.GET, "/api/inventories/**")
                    .hasAnyRole("ADMIN", "PRODUCT_MANAGER", "SALE_STAFF")
                .requestMatchers("/api/inventories/**").hasAnyRole("ADMIN", "PRODUCT_MANAGER")
                // Hóa đơn: SALE_STAFF tạo, ADMIN + PRODUCT_MANAGER xem tất cả
                .requestMatchers(HttpMethod.POST, "/api/invoices").hasAnyRole("SALE_STAFF", "ADMIN")
                .requestMatchers("/api/invoices/**").hasAnyRole("ADMIN", "PRODUCT_MANAGER", "SALE_STAFF")
                // Chi nhánh: ADMIN quản lý
                .requestMatchers(HttpMethod.POST, "/api/branches/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/branches/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/branches/**").hasRole("ADMIN")
                // Hồ sơ cá nhân: mọi user đã đăng nhập được xem/cập nhật chính mình
                .requestMatchers(HttpMethod.GET, "/api/users/me").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/users/me", "/api/users/me/password").authenticated()
                // Người dùng: ADMIN quản lý
                .requestMatchers("/api/users/**").hasRole("ADMIN")
                // Còn lại phải auth
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
