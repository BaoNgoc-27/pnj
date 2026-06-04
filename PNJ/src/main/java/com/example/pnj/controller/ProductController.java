package com.example.pnj.controller;

import com.example.pnj.dto.request.ProductRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.ProductImageResponse;
import com.example.pnj.dto.response.ProductResponse;
import com.example.pnj.service.ProductImageService;
import com.example.pnj.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ProductImageService productImageService;

    @GetMapping("/next-code")
    public ResponseEntity<ApiResponse<String>> getNextCode() {
        return ResponseEntity.ok(ApiResponse.ok("Next product code", productService.generateProductCode()));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getAll(
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getAll(pageable)));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getList() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getAllList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductResponse>> create(@Valid @RequestBody ProductRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product created", productService.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> update(@PathVariable String id,
                                                               @Valid @RequestBody ProductRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Product updated", productService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        productService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Product deleted", null));
    }

    // ---- Images sub-resource ----
    @GetMapping("/{productId}/images")
    public ResponseEntity<ApiResponse<List<ProductImageResponse>>> getImages(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.ok(productImageService.getByProduct(productId)));
    }

    /**
     * Upload ảnh sản phẩm lên Cloudinary.
     * Content-Type: multipart/form-data
     * Form fields:
     *   - file       : file ảnh (required)
     *   - mainImage  : true/false (optional, default false)
     *   - sortOrder  : số thứ tự (optional)
     */
    @PostMapping(value = "/{productId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ProductImageResponse>> addImage(
            @PathVariable String productId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "false") Boolean mainImage,
            @RequestParam(required = false) Integer sortOrder) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Image uploaded",
                        productImageService.addImage(productId, file, mainImage, sortOrder)));
    }

    @DeleteMapping("/{productId}/images/{imageId}")
    public ResponseEntity<ApiResponse<Void>> deleteImage(@PathVariable String productId,
                                                          @PathVariable String imageId) {
        productImageService.deleteImage(imageId);
        return ResponseEntity.ok(ApiResponse.ok("Image deleted", null));
    }
}

