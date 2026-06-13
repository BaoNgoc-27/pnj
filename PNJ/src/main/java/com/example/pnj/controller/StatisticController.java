package com.example.pnj.controller;

import com.example.pnj.dto.request.StatisticFilterRequest;
import com.example.pnj.dto.request.BusinessStatisticDto;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.service.StatisticService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticController {

    private final StatisticService statisticService;

    /**
     * GET /api/statistics/summary?branchId=&from=yyyy-MM-dd&to=yyyy-MM-dd
     */
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<BusinessStatisticDto>> getSummary(
            @RequestParam(required = false) String branchId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        StatisticFilterRequest filter = StatisticFilterRequest.builder()
                .branchId(branchId)
                .from(from)
                .to(to)
                .build();
        return ResponseEntity.ok(ApiResponse.ok(statisticService.getSummary(filter)));
    }

    /**
     * GET /api/statistics/top-selling?limit=10
     */
    @GetMapping("/top-selling")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTopSelling(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(statisticService.getTopSellingProducts(limit)));
    }

    /**
     * GET /api/statistics/monthly?branchId=&from=yyyy-MM-dd&to=yyyy-MM-dd&months=6
     */
    @GetMapping("/monthly")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMonthlyRevenue(
            @RequestParam(required = false) String branchId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "6") int months) {
        StatisticFilterRequest filter = StatisticFilterRequest.builder()
                .branchId(branchId)
                .from(from)
                .to(to)
                .build();
        return ResponseEntity.ok(ApiResponse.ok(statisticService.getMonthlyRevenue(filter, months)));
    }
}
