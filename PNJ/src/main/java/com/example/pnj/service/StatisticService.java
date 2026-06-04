package com.example.pnj.service;

import com.example.pnj.dto.request.StatisticFilterRequest;
import com.example.pnj.dto.request.BusinessStatisticDto;
import com.example.pnj.model.enums.InvoiceStatus;
import com.example.pnj.repository.InvoiceItemRepository;
import com.example.pnj.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StatisticService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;

    public BusinessStatisticDto getSummary(StatisticFilterRequest filter) {
        LocalDateTime from = filter.getFrom() != null
                ? filter.getFrom().atStartOfDay()
                : LocalDateTime.of(2000, 1, 1, 0, 0);
        LocalDateTime to = filter.getTo() != null
                ? filter.getTo().atTime(LocalTime.MAX)
                : LocalDateTime.now();

        List<Object[]> stats = invoiceRepository.sumStatistics(filter.getBranchId(), from, to, InvoiceStatus.PAID);
        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        BigDecimal netRev = BigDecimal.ZERO;
        
        if (!stats.isEmpty() && stats.get(0) != null) {
            Object[] row = stats.get(0);
            totalRevenue = (BigDecimal) row[0];
            totalDiscount = (BigDecimal) row[1];
            netRev = (BigDecimal) row[2];
        }

        Long totalInvoices = invoiceRepository.countPaid(filter.getBranchId(), from, to, InvoiceStatus.PAID);

        // Tổng sản phẩm bán = sum quảng cáo của toàn bộ top-selling (PAID)
        List<Object[]> topSelling = invoiceItemRepository.findTopSellingProducts(InvoiceStatus.PAID);
        long totalProductsSold = topSelling.stream()
                .mapToLong(r -> ((Number) r[2]).longValue())
                .sum();

        BigDecimal totalImportCost = invoiceItemRepository.sumImportCost(filter.getBranchId(), from, to, InvoiceStatus.PAID);
        BigDecimal grossProfit = netRev.subtract(totalImportCost != null ? totalImportCost : BigDecimal.ZERO);

        return BusinessStatisticDto.builder()
                .totalInvoices(totalInvoices)
                .totalProductsSold(totalProductsSold)
                .totalRevenue(totalRevenue)
                .totalDiscount(totalDiscount)
                .netRevenue(netRev)
                .grossProfit(grossProfit)
                .build();
    }

    /** Top N sản phẩm bán chạy */
    public List<Map<String, Object>> getTopSellingProducts(int limit) {
        List<Object[]> raw = invoiceItemRepository.findTopSellingProducts(InvoiceStatus.PAID);
        return raw.stream().limit(limit).map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("productCode", r[0]);
            m.put("productName", r[1]);
            m.put("totalQuantity", r[2]);
            return m;
        }).toList();
    }
}
