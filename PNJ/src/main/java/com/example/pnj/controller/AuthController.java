package com.example.pnj.controller;

import com.example.pnj.dto.request.LoginRequest;
import com.example.pnj.dto.request.RegisterRequest;
import com.example.pnj.dto.request.TokenRefreshRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.AuthResponse;
import com.example.pnj.dto.response.TokenRefreshResponse;
import com.example.pnj.dto.response.UserResponse;
import com.example.pnj.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(req)));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("User registered successfully", authService.register(req)));
    }

    @PostMapping("/refreshtoken")
    public ResponseEntity<ApiResponse<TokenRefreshResponse>> refreshToken(@Valid @RequestBody TokenRefreshRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed successfully", authService.refreshToken(req)));
    }
}
