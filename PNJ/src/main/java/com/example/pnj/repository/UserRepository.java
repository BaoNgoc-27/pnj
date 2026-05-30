package com.example.pnj.repository;

import com.example.pnj.model.User;
import com.example.pnj.model.enums.UserRole;
import com.example.pnj.model.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);

    @EntityGraph(attributePaths = {"branch"})
    Page<User> findByStatus(UserStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"branch"})
    List<User> findByStatus(UserStatus status);

    List<User> findByRole(UserRole role);
    List<User> findByBranchId(String branchId);
}
