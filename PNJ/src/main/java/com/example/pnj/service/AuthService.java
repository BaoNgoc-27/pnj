package com.example.pnj.service;

import com.example.pnj.dto.request.LoginRequest;
import com.example.pnj.dto.request.RegisterRequest;
import com.example.pnj.dto.request.TokenRefreshRequest;
import com.example.pnj.dto.response.AuthResponse;
import com.example.pnj.dto.response.TokenRefreshResponse;
import com.example.pnj.dto.response.UserResponse;
import com.example.pnj.exception.BusinessException;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Branch;
import com.example.pnj.model.RefreshToken;
import com.example.pnj.model.User;
import com.example.pnj.model.enums.UserRole;
import com.example.pnj.model.enums.UserStatus;
import com.example.pnj.repository.BranchRepository;
import com.example.pnj.repository.UserRepository;
import com.example.pnj.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;
    private final BranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;

    @Transactional
    public AuthResponse login(LoginRequest req) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword()));
        } catch (AuthenticationException e) {
            throw new BusinessException("Invalid username or password");
        }

        User user = userRepository.findByUsername(req.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User", req.getUsername()));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BusinessException("Account is " + user.getStatus().name().toLowerCase());
        }

        String token = jwtUtils.generateToken(user.getUsername());
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());
        UserResponse userResponse = toResponse(user);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .refreshToken(refreshToken.getToken())
                .user(userResponse)
                .build();
    }

    @Transactional
    public UserResponse register(RegisterRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new DuplicateResourceException("Username already exists: " + req.getUsername());
        }
        if (req.getEmail() != null && !req.getEmail().isBlank() && userRepository.existsByEmail(req.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + req.getEmail());
        }

        Branch branch = null;
        if (req.getBranchId() != null && !req.getBranchId().isBlank()) {
            branch = branchRepository.findById(req.getBranchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Branch", req.getBranchId()));
        }

        UserRole role = req.getRole() != null ? req.getRole() : UserRole.SALE_STAFF;

        User user = User.builder()
                .username(req.getUsername())
                .password(passwordEncoder.encode(req.getPassword()))
                .fullName(req.getFullName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .role(role)
                .status(UserStatus.ACTIVE)
                .branch(branch)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public TokenRefreshResponse refreshToken(TokenRefreshRequest req) {
        String requestRefreshToken = req.getRefreshToken();

        return refreshTokenService.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    String token = jwtUtils.generateToken(user.getUsername());
                    return TokenRefreshResponse.builder()
                            .accessToken(token)
                            .refreshToken(requestRefreshToken)
                            .build();
                })
                .orElseThrow(() -> new BusinessException("Refresh token is not in database!"));
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .username(u.getUsername())
                .fullName(u.getFullName())
                .email(u.getEmail())
                .phone(u.getPhone())
                .role(u.getRole())
                .status(u.getStatus())
                .branchId(u.getBranch() != null ? u.getBranch().getId() : null)
                .branchName(u.getBranch() != null ? u.getBranch().getBranchName() : null)
                .createdAt(u.getCreatedAt())
                .updatedAt(u.getUpdatedAt())
                .build();
    }
}
