package com.example.pnj.service;

import com.example.pnj.dto.request.BranchRequest;
import com.example.pnj.dto.response.BranchResponse;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Branch;
import com.example.pnj.repository.BranchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BranchService {

    private final BranchRepository branchRepository;

    public Page<BranchResponse> getAll(Pageable pageable) {
        return branchRepository.findByActiveTrue(pageable).map(this::toResponse);
    }

    public List<BranchResponse> getAllList() {
        return branchRepository.findByActiveTrue().stream().map(this::toResponse).toList();
    }

    public BranchResponse getById(String id) {
        return toResponse(findOrThrow(id));
    }

    public Branch findEntityById(String id) {
        return findOrThrow(id);
    }

    @Transactional
    public BranchResponse create(BranchRequest request) {
        String code = request.getBranchCode();
        if (code == null || code.trim().isEmpty()) {
            // Tự động sinh mã nhánh nếu để trống: CN001, CN002...
            long count = branchRepository.count();
            code = String.format("CN%03d", count + 1);
        } else {
            if (branchRepository.existsByBranchCode(code)) {
                throw new DuplicateResourceException("Branch code already exists: " + code);
            }
        }
        Branch branch = Branch.builder()
                .branchCode(code)
                .branchName(request.getBranchName())
                .address(request.getAddress())
                .phone(request.getPhone())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .active(request.getActive() != null ? request.getActive() : true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        return toResponse(branchRepository.save(branch));
    }

    @Transactional
    public BranchResponse update(String id, BranchRequest request) {
        Branch branch = findOrThrow(id);
        if (request.getBranchCode() != null && !request.getBranchCode().trim().isEmpty()) {
            if (!branch.getBranchCode().equals(request.getBranchCode())
                    && branchRepository.existsByBranchCode(request.getBranchCode())) {
                throw new DuplicateResourceException("Branch code already exists: " + request.getBranchCode());
            }
            branch.setBranchCode(request.getBranchCode());
        }
        branch.setBranchName(request.getBranchName());
        branch.setAddress(request.getAddress());
        branch.setPhone(request.getPhone());
        branch.setLatitude(request.getLatitude());
        branch.setLongitude(request.getLongitude());
        if (request.getActive() != null) branch.setActive(request.getActive());
        branch.setUpdatedAt(LocalDateTime.now());
        return toResponse(branchRepository.save(branch));
    }

    @Transactional
    public void delete(String id) {
        Branch branch = findOrThrow(id);
        branch.setActive(false);
        branch.setUpdatedAt(LocalDateTime.now());
        branchRepository.save(branch);
    }

    private String generateBranchCode() {
        return branchRepository.findTopByOrderByBranchCodeDesc()
                .map(Branch::getBranchCode)
                .filter(c -> c.startsWith("CN"))
                .map(c -> {
                    try {
                        int num = Integer.parseInt(c.substring(2));
                        return String.format("CN%03d", num + 1);
                    } catch (Exception e) {
                        return "CN001";
                    }
                })
                .orElse("CN001");
    }

    // ---- helpers ----
    Branch findOrThrow(String id) {
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Branch", id));
    }

    private BranchResponse toResponse(Branch b) {
        return BranchResponse.builder()
                .id(b.getId())
                .branchCode(b.getBranchCode())
                .branchName(b.getBranchName())
                .address(b.getAddress())
                .phone(b.getPhone())
                .latitude(b.getLatitude())
                .longitude(b.getLongitude())
                .active(b.getActive())
                .createdAt(b.getCreatedAt())
                .updatedAt(b.getUpdatedAt())
                .build();
    }
}
