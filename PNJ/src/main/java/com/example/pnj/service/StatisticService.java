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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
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

        Long totalProductsSold = invoiceItemRepository.sumQuantitySold(
                filter.getBranchId(), from, to, InvoiceStatus.PAID);

        BigDecimal itemGrossProfit = invoiceItemRepository.sumItemGrossProfit(
                filter.getBranchId(), from, to, InvoiceStatus.PAID);
        BigDecimal grossProfit = (itemGrossProfit != null ? itemGrossProfit : BigDecimal.ZERO)
                .subtract(totalDiscount != null ? totalDiscount : BigDecimal.ZERO);

        return BusinessStatisticDto.builder()
                .totalInvoices(totalInvoices)
                .totalProductsSold(totalProductsSold != null ? totalProductsSold : 0)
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

    public List<Map<String, Object>> getMonthlyRevenue(StatisticFilterRequest filter, int months) {
        LocalDate toDate = filter.getTo() != null ? filter.getTo() : LocalDate.now();
        LocalDate fromDate = filter.getFrom() != null
                ? filter.getFrom()
                : YearMonth.from(toDate).minusMonths(Math.max(months, 1) - 1).atDay(1);

        LocalDateTime from = fromDate.atStartOfDay();
        LocalDateTime to = toDate.atTime(LocalTime.MAX);

        Map<String, Map<String, Object>> monthly = new LinkedHashMap<>();
        YearMonth startMonth = YearMonth.from(fromDate);
        YearMonth endMonth = YearMonth.from(toDate);
        for (YearMonth cursor = startMonth; !cursor.isAfter(endMonth); cursor = cursor.plusMonths(1)) {
            String key = monthKey(cursor.getYear(), cursor.getMonthValue());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("year", cursor.getYear());
            row.put("monthNumber", cursor.getMonthValue());
            row.put("month", "T" + cursor.getMonthValue() + "/" + cursor.getYear());
            row.put("revenue", BigDecimal.ZERO);
            row.put("orders", 0L);
            row.put("grossProfit", BigDecimal.ZERO);
            monthly.put(key, row);
        }

        List<Object[]> revenueRows = invoiceRepository.monthlyRevenue(
                filter.getBranchId(), from, to, InvoiceStatus.PAID);
        for (Object[] row : revenueRows) {
            String key = monthKey(((Number) row[0]).intValue(), ((Number) row[1]).intValue());
            Map<String, Object> target = monthly.get(key);
            if (target != null) {
                target.put("revenue", row[2]);
                target.put("orders", row[3]);
                target.put("invoiceDiscount", row[4]);
            }
        }

        List<Object[]> grossRows = invoiceItemRepository.monthlyItemGrossProfit(
                filter.getBranchId(), from, to, InvoiceStatus.PAID);
        for (Object[] row : grossRows) {
            String key = monthKey(((Number) row[0]).intValue(), ((Number) row[1]).intValue());
            Map<String, Object> target = monthly.get(key);
            if (target != null) {
                BigDecimal itemGrossProfit = (BigDecimal) row[2];
                BigDecimal invoiceDiscount = (BigDecimal) target.getOrDefault("invoiceDiscount", BigDecimal.ZERO);
                target.put("grossProfit", itemGrossProfit.subtract(invoiceDiscount));
                target.remove("invoiceDiscount");
            }
        }

        return new ArrayList<>(monthly.values());
    }

    private String monthKey(int year, int month) {
        return year + "-" + month;
    }
}
