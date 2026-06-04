package com.example.pnj.controller;

import com.example.pnj.dto.request.CategoryRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.CategoryResponse;
import com.example.pnj.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    /** Lấy mã hạng mục tiếp theo */
    @GetMapping("/next-code")
    public ResponseEntity<ApiResponse<String>> getNextCode() {
        return ResponseEntity.ok(ApiResponse.ok("Next category code", categoryService.generateCategoryCode()));
    }

    /** Lấy toàn bộ hạng mục (phẳng — dùng cho admin quản lý) */
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getAll()));
    }

    /**
     * Lấy danh sách hạng mục gốc, mỗi hạng mục gốc kèm danh sách con.
     * Dùng cho hiển thị menu phân cấp ở giao diện người dùng.
     * GET /api/categories/roots
     */
    @GetMapping("/roots")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getRoots() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getRootCategories()));
    }

    /**
     * Lấy danh sách hạng mục con của một hạng mục cha.
     * GET /api/categories/{id}/children
     */
    @GetMapping("/{id}/children")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getChildren(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getChildren(id)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>> create(@Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Category created", categoryService.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> update(@PathVariable String id,
                                                                @Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated", categoryService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        categoryService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Category deleted", null));
    }
}
