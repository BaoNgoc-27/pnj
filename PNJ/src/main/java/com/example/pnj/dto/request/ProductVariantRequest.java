package com.example.pnj.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantRequest {

    private String id; // Optional, used for updates

    @NotBlank
    private String skuCode;

    @NotBlank
    private String size;

    @DecimalMin("0.00")
    private BigDecimal weight;

    private String weightUnit;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal importPrice;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal sellingPrice;

    @DecimalMin("0.00")
    private BigDecimal discountPrice;

    @NotNull
    private Integer totalStock;
}
