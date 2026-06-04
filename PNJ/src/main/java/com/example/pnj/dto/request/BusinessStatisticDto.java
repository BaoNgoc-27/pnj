package com.example.pnj.dto.request;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BusinessStatisticDto {

    private Long totalInvoices;

    private Long totalProductsSold;

    private BigDecimal totalRevenue;

    private BigDecimal totalDiscount;

    private BigDecimal netRevenue;

    private BigDecimal grossProfit;
}