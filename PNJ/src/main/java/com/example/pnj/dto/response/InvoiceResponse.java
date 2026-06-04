package com.example.pnj.dto.response;

import com.example.pnj.model.enums.InvoiceStatus;
import com.example.pnj.model.enums.PaymentMethod;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InvoiceResponse {
    private String id;
    private String invoiceCode;
    private String branchId;
    private String branchName;
    private String saleStaffId;
    private String saleStaffName;
    private String customerName;
    private String customerPhone;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private BigDecimal finalAmount;
    private PaymentMethod paymentMethod;
    private InvoiceStatus status;
    private LocalDateTime createdAt;
    private List<InvoiceItemResponse> items;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class InvoiceItemResponse {
        private String id;
        private String productId;
        private String productCode;
        private String productName;
        private Integer quantity;
        /** Giá lúc bán – snapshot, KHÔNG phải giá hiện tại của sản phẩm */
        private BigDecimal sellingPrice;
        private BigDecimal importPrice;
        private BigDecimal discountAmount;
        private BigDecimal lineTotal;
    }
}
