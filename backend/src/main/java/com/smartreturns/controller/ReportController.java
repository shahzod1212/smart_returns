package com.smartreturns.controller;

import com.smartreturns.dto.Dtos.HandlingRow;
import com.smartreturns.dto.Dtos.KpiResponse;
import com.smartreturns.dto.Dtos.SizeFitTop;
import com.smartreturns.dto.Dtos.TrendPoint;
import com.smartreturns.dto.Dtos.WeeklyReportRow;
import com.smartreturns.service.ReportService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/weekly")
    public List<WeeklyReportRow> weekly(@RequestParam(defaultValue = "7d") String period) {
        return reportService.weekly(period);
    }

    @GetMapping("/kpis")
    public KpiResponse kpis(@RequestParam(defaultValue = "7d") String period) {
        return reportService.kpis(period);
    }

    @GetMapping("/trend")
    public List<TrendPoint> trend(@RequestParam(defaultValue = "5") int weeks) {
        return reportService.trend(weeks);
    }

    @GetMapping("/size-fit-top")
    public List<SizeFitTop> sizeFitTop(@RequestParam(defaultValue = "7d") String period,
                                       @RequestParam(defaultValue = "5") int limit) {
        return reportService.topSizeFit(period, limit);
    }

    @GetMapping("/handling")
    public List<HandlingRow> handling(@RequestParam(defaultValue = "7d") String period) {
        return reportService.handling(period);
    }
}
