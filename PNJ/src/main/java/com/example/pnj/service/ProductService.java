package com.example.pnj.service;

import com.example.pnj.dto.request.ProductRequest;
import com.example.pnj.dto.response.ProductImageResponse;
import com.example.pnj.dto.response.ProductResponse;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Category;
import com.example.pnj.model.Material;
import com.example.pnj.model.Product;
import com.example.pnj.dto.request.ProductVariantRequest;
import com.example.pnj.dto.response.ProductVariantResponse;
import com.example.pnj.model.ProductVariant;
import com.example.pnj.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final MaterialRepository materialRepository;
    private final ProductImageRepository productImageRepository;
    private final InventoryRepository inventoryRepository;

    public Page<ProductResponse> getAll(Pageable pageable) {
        return productRepository.findAll(pageable).map(this::toResponse);
    }

    public List<ProductResponse> getAllList() {
        return productRepository.findAll().stream().map(this::toResponse).toList();
    }

    public ProductResponse getById(String id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        if (productRepository.existsByProductCode(req.getProductCode())) {
            throw new DuplicateResourceException("Product code already exists: " + req.getProductCode());
        }
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", req.getCategoryId()));
        Material material = null;
        if (req.getMaterialId() != null) {
            material = materialRepository.findById(req.getMaterialId())
                    .orElseThrow(() -> new ResourceNotFoundException("Material", String.valueOf(req.getMaterialId())));
        }
        Material purity = null;
        if (req.getPurityId() != null) {
            purity = materialRepository.findById(req.getPurityId())
                    .orElseThrow(() -> new ResourceNotFoundException("Purity", String.valueOf(req.getPurityId())));
        }
        Material color = null;
        if (req.getColorId() != null) {
            color = materialRepository.findById(req.getColorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Color", String.valueOf(req.getColorId())));
        }
        Material goldAge = null;
        if (req.getGoldAgeId() != null) {
            goldAge = materialRepository.findById(req.getGoldAgeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Gold Age", String.valueOf(req.getGoldAgeId())));
        }

        String code = req.getProductCode() != null && !req.getProductCode().trim().isEmpty()
                ? req.getProductCode()
                : generateProductCode();

        if (productRepository.existsByProductCode(code)) {
            throw new DuplicateResourceException("Product code already exists: " + code);
        }

        Product product = Product.builder()
                .productCode(code)
                .productName(req.getProductName())
                .category(category)
                .material(material)
                .purity(purity)
                .color(color)
                .goldAge(goldAge)
                .gender(req.getGender())
                .description(req.getDescription())
                .status(req.getStatus())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        
        mergeVariants(product, req.getVariants());

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(String id, ProductRequest req) {
        Product product = findOrThrow(id);
        if (req.getProductCode() != null && !req.getProductCode().trim().isEmpty()) {
            if (!product.getProductCode().equals(req.getProductCode())
                    && productRepository.existsByProductCode(req.getProductCode())) {
                throw new DuplicateResourceException("Product code already exists: " + req.getProductCode());
            }
            product.setProductCode(req.getProductCode());
        }
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", req.getCategoryId()));
        Material material = null;
        if (req.getMaterialId() != null) {
            material = materialRepository.findById(req.getMaterialId())
                    .orElseThrow(() -> new ResourceNotFoundException("Material", String.valueOf(req.getMaterialId())));
        }
        Material purity = null;
        if (req.getPurityId() != null) {
            purity = materialRepository.findById(req.getPurityId())
                    .orElseThrow(() -> new ResourceNotFoundException("Purity", String.valueOf(req.getPurityId())));
        }
        Material color = null;
        if (req.getColorId() != null) {
            color = materialRepository.findById(req.getColorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Color", String.valueOf(req.getColorId())));
        }
        Material goldAge = null;
        if (req.getGoldAgeId() != null) {
            goldAge = materialRepository.findById(req.getGoldAgeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Gold Age", String.valueOf(req.getGoldAgeId())));
        }

        product.setProductCode(req.getProductCode());
        product.setProductName(req.getProductName());
        product.setCategory(category);
        product.setMaterial(material);
        product.setPurity(purity);
        product.setColor(color);
        product.setGoldAge(goldAge);
        product.setGender(req.getGender());
        product.setDescription(req.getDescription());
        product.setStatus(req.getStatus());
        product.setUpdatedAt(LocalDateTime.now());

        mergeVariants(product, req.getVariants());

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(String id) {
        Product product = findOrThrow(id);
        product.setStatus(com.example.pnj.model.enums.ProductStatus.INACTIVE);
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);
    }

    public String generateProductCode() {
        return productRepository.findTopByOrderByProductCodeDesc()
                .map(Product::getProductCode)
                .filter(c -> c.startsWith("PRD"))
                .map(c -> {
                    try {
                        int num = Integer.parseInt(c.substring(3));
                        return String.format("PRD%04d", num + 1);
                    } catch (Exception e) {
                        return "PRD0001";
                    }
                })
                .orElse("PRD0001");
    }

    // ---- helpers ----
    private void mergeVariants(Product product, List<ProductVariantRequest> requests) {
        if (requests == null) return;
        Map<String, ProductVariant> existingVariants = product.getVariants().stream()
                .filter(v -> v.getId() != null)
                .collect(Collectors.toMap(ProductVariant::getId, v -> v));

        List<ProductVariant> updatedVariants = new ArrayList<>();
        for (ProductVariantRequest req : requests) {
            ProductVariant variant;
            if (req.getId() != null && existingVariants.containsKey(req.getId())) {
                variant = existingVariants.get(req.getId());
            } else {
                variant = new ProductVariant();
                variant.setProduct(product);
                variant.setCreatedAt(LocalDateTime.now());
            }
            String sku = req.getSkuCode();
            if (sku == null || sku.trim().isEmpty()) {
                String sizeOrWeight = req.getSize() != null && !req.getSize().trim().isEmpty() ? req.getSize().trim() : 
                                      (req.getWeight() != null ? String.valueOf(req.getWeight()) : "V");
                sku = product.getProductCode() + "-" + sizeOrWeight.replace(" ", "").toUpperCase();
            }
            variant.setSkuCode(sku);
            variant.setSize(req.getSize());
            variant.setWeight(req.getWeight());
            variant.setWeightUnit(req.getWeightUnit());
            variant.setImportPrice(req.getImportPrice());
            variant.setSellingPrice(req.getSellingPrice());
            variant.setDiscountPrice(req.getDiscountPrice());
            variant.setTotalStock(req.getTotalStock() != null ? req.getTotalStock() : 0);
            variant.setUpdatedAt(LocalDateTime.now());
            updatedVariants.add(variant);
        }
        product.getVariants().clear();
        product.getVariants().addAll(updatedVariants);
    }
    public Product findOrThrow(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    ProductResponse toResponse(Product p) {
        List<ProductImageResponse> images = productImageRepository
                .findByProductIdOrderBySortOrderAsc(p.getId())
                .stream()
                .map(img -> ProductImageResponse.builder()
                        .id(img.getId())
                        .productId(p.getId())
                        .imageUrl(img.getImageUrl())
                        .mainImage(img.getMainImage())
                        .sortOrder(img.getSortOrder())
                        .createdAt(img.getCreatedAt())
                        .build())
                .toList();

        Integer totalStock = inventoryRepository.sumQuantityByProductId(p.getId());

        List<ProductVariantResponse> variantResponses = p.getVariants().stream()
                .map(v -> ProductVariantResponse.builder()
                        .id(v.getId())
                        .skuCode(v.getSkuCode())
                        .size(v.getSize())
                        .weight(v.getWeight())
                        .weightUnit(v.getWeightUnit())
                        .importPrice(v.getImportPrice())
                        .sellingPrice(v.getSellingPrice())
                        .discountPrice(v.getDiscountPrice())
                        .totalStock(inventoryRepository.sumQuantityByVariantId(v.getId()))
                        .build())
                .toList();

        return ProductResponse.builder()
                .id(p.getId())
                .productCode(p.getProductCode())
                .productName(p.getProductName())
                .categoryId(p.getCategory().getId())
                .categoryName(p.getCategory().getCategoryName())
                .materialId(p.getMaterial() != null ? p.getMaterial().getId() : null)
                .materialName(p.getMaterial() != null ? p.getMaterial().getMaterialName() : null)
                .purityId(p.getPurity() != null ? p.getPurity().getId() : null)
                .purityName(p.getPurity() != null ? p.getPurity().getMaterialName() : null)
                .colorId(p.getColor() != null ? p.getColor().getId() : null)
                .colorName(p.getColor() != null ? p.getColor().getMaterialName() : null)
                .goldAgeId(p.getGoldAge() != null ? p.getGoldAge().getId() : null)
                .goldAgeName(p.getGoldAge() != null ? p.getGoldAge().getMaterialName() : null)
                .gender(p.getGender())
                .description(p.getDescription())
                .status(p.getStatus())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .images(images)
                .variants(variantResponses)
                .totalStock(totalStock)
                .build();
    }
}
