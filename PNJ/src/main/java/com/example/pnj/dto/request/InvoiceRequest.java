package com.example.pnj.dto.request;

import com.example.pnj.model.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvoiceRequest {

    @NotBlank
    private String branchId;

    private String customerName;

    @Size(max = 20)
    private String customerPhone;

    @DecimalMin("0.00")
    private BigDecimal discountAmount;

    @NotNull
    private PaymentMethod paymentMethod;

    @NotEmpty @Valid
    private List<InvoiceItemRequest> items;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class InvoiceItemRequest {

        @NotBlank
        private String productId;

        @NotNull @Min(1)
        private Integer quantity;

        /** Có thể để null → service sẽ lấy products.sellingPrice làm snapshot */
        private BigDecimal sellingPrice;

        @DecimalMin("0.00")
        private BigDecimal discountAmount;
    }
}
