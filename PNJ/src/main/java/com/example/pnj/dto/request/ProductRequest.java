package com.example.pnj.dto.request;

import com.example.pnj.model.enums.ProductStatus;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductRequest {

    @Size(max = 50)
    private String productCode;

    @NotBlank @Size(max = 200)
    private String productName;

    @NotBlank
    private String categoryId;

    private String materialId; // Optional base material

    private String purityId;
    
    private String colorId;

    private String goldAgeId;

    @Size(max = 20)
    private String gender;

    @NotNull
    private List<ProductVariantRequest> variants;

    private String description;

    @NotNull
    private ProductStatus status;
}
