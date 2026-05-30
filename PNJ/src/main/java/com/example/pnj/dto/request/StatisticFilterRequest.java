package com.example.pnj.dto.request;

import lombok.*;

import java.time.LocalDate;

/**
 * Bộ lọc cho thống kê kinh doanh.
 * Tất cả trường đều optional; null = không lọc theo trường đó.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StatisticFilterRequest {
    private String branchId;
    private LocalDate from;
    private LocalDate to;
}
