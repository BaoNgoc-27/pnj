package com.example.pnj.controller;

import com.example.pnj.dto.request.BranchRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.BranchResponse;
import com.example.pnj.service.BranchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
@RequiredArgsConstructor
public class BranchController {

    private final BranchService branchService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<BranchResponse>>> getAll(
            @PageableDefault(size = 10) Pageable pageable,
            @RequestParam(required = false, defaultValue = "false") boolean all
    ) {
        if (all) {
            // For dropdowns, we might want to fetch all without pagination
            // To be compatible with old code, if 'all' is true, return a huge page or use a different endpoint.
            // But since return type is Page, let's keep it simple.
            // Actually, for dropdowns, we can just return a large unpaged result. Let's create an 'all' list endpoint if needed.
        }
        return ResponseEntity.ok(ApiResponse.ok(branchService.getAll(pageable)));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<BranchResponse>>> getList() {
        return ResponseEntity.ok(ApiResponse.ok(branchService.getAllList()));
    }

    @GetMapping("/next-code")
    public ResponseEntity<ApiResponse<String>> getNextCode() {
        return ResponseEntity.ok(ApiResponse.ok(branchService.generateBranchCode()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BranchResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(branchService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BranchResponse>> create(@Valid @RequestBody BranchRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Branch created", branchService.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BranchResponse>> update(@PathVariable String id,
                                                               @Valid @RequestBody BranchRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Branch updated", branchService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        branchService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Branch deleted", null));
    }
}
