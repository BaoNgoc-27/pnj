package com.example.pnj.controller;

import com.example.pnj.dto.request.InventoryRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.InventoryResponse;
import com.example.pnj.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import java.util.List;

@RestController
@RequestMapping("/api/inventories")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<InventoryResponse>>> getAll(
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(inventoryService.getAll(pageable)));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<InventoryResponse>>> getList() {
        return ResponseEntity.ok(ApiResponse.ok(inventoryService.getAllList()));
    }

    @GetMapping("/branch/{branchId}")
    public ResponseEntity<ApiResponse<List<InventoryResponse>>> getByBranch(@PathVariable String branchId) {
        return ResponseEntity.ok(ApiResponse.ok(inventoryService.getByBranch(branchId)));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<InventoryResponse>>> getByProduct(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.ok(inventoryService.getByProduct(productId)));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<InventoryResponse>>> getLowStock(
            @RequestParam(required = false) String branchId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(inventoryService.getLowStock(branchId)));
    }

    /** Tạo mới hoặc cập nhật số lượng tồn kho cho cặp (product, branch) */
    @PutMapping
    public ResponseEntity<ApiResponse<InventoryResponse>> upsert(@Valid @RequestBody InventoryRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Inventory updated", inventoryService.upsert(req)));
    }
}
