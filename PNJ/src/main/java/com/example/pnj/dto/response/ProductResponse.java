package com.example.pnj.dto.response;

import com.example.pnj.model.enums.ProductStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductResponse {
    private String id;
    private String productCode;
    private String productName;
    private String categoryId;
    private String categoryName;
    private String materialId;
    private String materialName;
    private String purityId;
    private String purityName;
    private String colorId;
    private String colorName;
    private String goldAgeId;
    private String goldAgeName;
    private String gender;
    private String description;
    private List<ProductVariantResponse> variants;
    private ProductStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<ProductImageResponse> images;
    /** Tổng tồn kho trên tất cả chi nhánh */
    private Integer totalStock;
}
