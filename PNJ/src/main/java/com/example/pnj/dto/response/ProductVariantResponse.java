package com.example.pnj.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantResponse {

    private String id;
    private String skuCode;
    private String size;
    private BigDecimal weight;
    private String weightUnit;
    private BigDecimal importPrice;
    private BigDecimal sellingPrice;
    private BigDecimal discountPrice;
    private Integer totalStock;
}
