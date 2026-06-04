package com.example.pnj.controller;

import com.example.pnj.dto.request.MaterialRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.MaterialResponse;
import com.example.pnj.service.MaterialService;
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
@RequestMapping("/api/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping("/next-code")
    public ResponseEntity<ApiResponse<String>> getNextCode() {
        return ResponseEntity.ok(ApiResponse.ok("Next material code", materialService.generateMaterialCode()));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<MaterialResponse>>> getAll(
            @RequestParam(required = false) String type,
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(materialService.getAll(type, pageable)));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<MaterialResponse>>> getList(
            @RequestParam(required = false) String type
    ) {
        return ResponseEntity.ok(ApiResponse.ok(materialService.getAllList(type)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(materialService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MaterialResponse>> create(@Valid @RequestBody MaterialRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Material created", materialService.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialResponse>> update(@PathVariable String id,
                                                                @Valid @RequestBody MaterialRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Material updated", materialService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        materialService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Material deleted", null));
    }
}
