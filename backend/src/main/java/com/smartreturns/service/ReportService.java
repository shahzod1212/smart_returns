package com.smartreturns.service;

import com.smartreturns.dto.Dtos.HandlingRow;
import com.smartreturns.dto.Dtos.KpiResponse;
import com.smartreturns.dto.Dtos.SizeFitTop;
import com.smartreturns.dto.Dtos.TrendPoint;
import com.smartreturns.dto.Dtos.WeeklyReportRow;
import com.smartreturns.util.MedianCalculator;
import com.smartreturns.util.Rates;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportService {

    private static final String SINCE = "DATE_SUB(NOW(), INTERVAL ? DAY)";
    private static final String SIZE_FIT = "('TOO_SMALL','TOO_LARGE','FIT')";

    private final JdbcTemplate jdbc;

    public static int periodDays(String period) {
        return "30d".equalsIgnoreCase(period) ? 30 : 7;
    }

    @Transactional(readOnly = true)
    public List<WeeklyReportRow> weekly(String period) {
        String sql = "SELECT r.return_reason AS reason, p.brand AS brand, p.category AS category, p.`size` AS product_size, "
                + "COUNT(r.return_id) AS cnt "
                + "FROM return_requests r JOIN products p ON r.product_id = p.product_id "
                + "WHERE r.request_date >= " + SINCE + " "
                + "GROUP BY r.return_reason, p.brand, p.category, p.`size` "
                + "ORDER BY cnt DESC, p.brand, p.category, p.`size`, r.return_reason";
        return jdbc.query(sql, (rs, i) -> new WeeklyReportRow(
                rs.getString("reason"), rs.getString("brand"), rs.getString("category"),
                rs.getString("product_size"), rs.getLong("cnt")), periodDays(period));
    }

    @Transactional(readOnly = true)
    public List<SizeFitTop> topSizeFit(String period, int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 20));
        String sql = "SELECT p.brand AS brand, p.category AS category, p.`size` AS product_size, "
                + "COUNT(r.return_id) AS cnt, "
                + "SUM(CASE WHEN r.return_reason = 'TOO_SMALL' THEN 1 ELSE 0 END) AS too_small "
                + "FROM return_requests r JOIN products p ON r.product_id = p.product_id "
                + "WHERE r.return_reason IN " + SIZE_FIT + " AND r.request_date >= " + SINCE + " "
                + "GROUP BY p.brand, p.category, p.`size` "
                + "ORDER BY cnt DESC, p.brand, p.category, p.`size` "
                + "LIMIT " + safeLimit;
        return jdbc.query(sql, (rs, i) -> new SizeFitTop(
                rs.getString("brand"), rs.getString("category"), rs.getString("product_size"),
                rs.getLong("cnt"), rs.getLong("too_small")), periodDays(period));
    }

    @Transactional(readOnly = true)
    public List<HandlingRow> handling(String period) {
        String sql = "SELECT handling_mode, COUNT(return_id) AS cnt FROM return_requests "
                + "WHERE request_date >= " + SINCE + " GROUP BY handling_mode ORDER BY handling_mode";
        return jdbc.query(sql, (rs, i) -> new HandlingRow(rs.getString("handling_mode"), rs.getLong("cnt")),
                periodDays(period));
    }

    @Transactional(readOnly = true)
    public KpiResponse kpis(String period) {
        int days = periodDays(period);
        long totalOrders = count("SELECT COUNT(*) FROM orders WHERE delivered_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)",
                days - 1);
        long totalReturns = count("SELECT COUNT(*) FROM return_requests WHERE request_date >= " + SINCE, days);
        long returnedOrders = count("SELECT COUNT(DISTINCT o.order_id) FROM orders o "
                + "JOIN return_requests r ON r.order_id = o.order_id "
                + "WHERE o.delivered_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)", days - 1);
        long sizeFit = count("SELECT COUNT(*) FROM return_requests WHERE return_reason IN " + SIZE_FIT
                + " AND request_date >= " + SINCE, days);
        long selfService = count("SELECT COUNT(*) FROM return_requests WHERE handling_mode = 'SELF_SERVICE' AND request_date >= "
                + SINCE, days);
        long graded = count("SELECT COUNT(*) FROM inspection_grades WHERE graded_at >= " + SINCE, days);
        long resellable = count("SELECT COUNT(*) FROM inspection_grades WHERE grade = 'RESELLABLE' AND graded_at >= "
                + SINCE, days);
        long resellableRestocked = count("SELECT COUNT(*) FROM inspection_grades WHERE grade = 'RESELLABLE' "
                + "AND restocked_at IS NOT NULL AND graded_at >= " + SINCE, days);

        String durationSql = "SELECT TIMESTAMPDIFF(MINUTE, r.received_at, g.graded_at) FROM inspection_grades g "
                + "JOIN return_requests r ON r.return_id = g.return_id "
                + "WHERE r.received_at IS NOT NULL AND g.graded_at >= " + SINCE;
        List<Long> minutes = jdbc.queryForList(durationSql, Long.class, days);
        List<Double> hours = new ArrayList<>();
        for (Long value : minutes) {
            if (value != null) {
                hours.add(value / 60.0);
            }
        }
        Double median = MedianCalculator.median(hours);
        Double medianRounded = median == null ? null : Rates.round1(median);

        return new KpiResponse(
                Rates.percent(returnedOrders, totalOrders),
                Rates.percent(sizeFit, totalReturns),
                Rates.percent(selfService, totalReturns),
                medianRounded,
                Rates.percent(resellableRestocked, resellable),
                totalOrders,
                returnedOrders,
                totalReturns,
                sizeFit,
                graded);
    }

    @Transactional(readOnly = true)
    public List<TrendPoint> trend(int weeks) {
        int safeWeeks = Math.max(1, Math.min(weeks, 12));
        List<TrendPoint> points = new ArrayList<>();
        for (int i = safeWeeks - 1; i >= 0; i--) {
            int from = (i + 1) * 7 - 1;
            int to = i * 7 - 1;
            long orders = count("SELECT COUNT(*) FROM orders WHERE delivered_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) "
                    + "AND delivered_date < DATE_SUB(CURDATE(), INTERVAL ? DAY)", from, to);
            long returns = count("SELECT COUNT(DISTINCT o.order_id) FROM orders o "
                    + "JOIN return_requests r ON r.order_id = o.order_id "
                    + "WHERE o.delivered_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) "
                    + "AND o.delivered_date < DATE_SUB(CURDATE(), INTERVAL ? DAY)", from, to);
            String label = i == 0 ? "Last 7 days" : i + (i == 1 ? " week ago" : " weeks ago");
            points.add(new TrendPoint(label, orders, returns, Rates.percent(returns, orders)));
        }
        return points;
    }

    private long count(String sql, Object... args) {
        Long value = jdbc.queryForObject(sql, Long.class, args);
        return value == null ? 0L : value;
    }
}
