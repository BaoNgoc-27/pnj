package com.example.pnj.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryResponse {
    private String id;
    private String productId;
    private String productCode;
    private String productName;
    private String branchId;
    private String branchName;
    private Integer quantity;
    private Integer minQuantity;
    private boolean lowStock;
    private LocalDateTime updatedAt;
}
