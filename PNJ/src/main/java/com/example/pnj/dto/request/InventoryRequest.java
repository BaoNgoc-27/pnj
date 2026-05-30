package com.example.pnj.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryRequest {

    @NotBlank
    private String productId;

    @NotBlank
    private String branchId;

    @NotNull @Min(0)
    private Integer quantity;

    @Min(0)
    private Integer minQuantity;
}
