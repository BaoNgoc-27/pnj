package com.example.pnj.repository;

import com.example.pnj.model.Branch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface BranchRepository extends JpaRepository<Branch, String> {
    boolean existsByBranchCode(String branchCode);
    Optional<Branch> findByBranchCode(String branchCode);

    Optional<Branch> findTopByOrderByBranchCodeDesc();

    Page<Branch> findByActiveTrue(Pageable pageable);
    List<Branch> findByActiveTrue();
}
