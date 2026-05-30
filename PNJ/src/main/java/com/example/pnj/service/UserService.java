package com.example.pnj.service;

import com.example.pnj.dto.request.UserRequest;
import com.example.pnj.dto.response.UserResponse;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Branch;
import com.example.pnj.model.User;
import com.example.pnj.model.enums.UserStatus;
import com.example.pnj.repository.BranchRepository;
import com.example.pnj.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final BranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;

    public Page<UserResponse> getAll(Pageable pageable) {
        return userRepository.findByStatus(UserStatus.ACTIVE, pageable).map(this::toResponse);
    }

    public List<UserResponse> getAllList() {
        return userRepository.findByStatus(UserStatus.ACTIVE).stream().map(this::toResponse).toList();
    }

    public UserResponse getById(String id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public UserResponse create(UserRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new DuplicateResourceException("Username already exists: " + req.getUsername());
        }
        if (req.getEmail() != null && userRepository.existsByEmail(req.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + req.getEmail());
        }
        Branch branch = resolveBranch(req.getBranchId());
        User user = User.builder()
                .username(req.getUsername())
                .password(passwordEncoder.encode(req.getPassword()))
                .fullName(req.getFullName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .role(req.getRole())
                .status(UserStatus.ACTIVE)
                .branch(branch)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse update(String id, UserRequest req) {
        User user = findOrThrow(id);
        if (!user.getUsername().equals(req.getUsername())
                && userRepository.existsByUsername(req.getUsername())) {
            throw new DuplicateResourceException("Username already exists: " + req.getUsername());
        }
        Branch branch = resolveBranch(req.getBranchId());
        user.setUsername(req.getUsername());
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        user.setFullName(req.getFullName());
        user.setEmail(req.getEmail());
        user.setPhone(req.getPhone());
        user.setRole(req.getRole());
        user.setBranch(branch);
        user.setUpdatedAt(LocalDateTime.now());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void delete(String id) {
        User user = findOrThrow(id);
        user.setStatus(UserStatus.INACTIVE);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    // ---- helpers ----
    private User findOrThrow(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    private Branch resolveBranch(String branchId) {
        if (branchId == null) return null;
        return branchRepository.findById(branchId)
                .orElseThrow(() -> new ResourceNotFoundException("Branch", branchId));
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
