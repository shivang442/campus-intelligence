package com.campus.intelligence.service;

import com.campus.intelligence.dto.AnalyticsResponse;
import com.campus.intelligence.entity.ComplaintStatus;
import com.campus.intelligence.repository.ComplaintRepository;
import com.campus.intelligence.repository.ResolutionFeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Month;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    @Autowired private ComplaintRepository complaintRepository;

    public AnalyticsResponse getAnalytics() {
        long total = complaintRepository.count();
        long open = complaintRepository.countByStatus(ComplaintStatus.OPEN);
        long assigned = complaintRepository.countByStatus(ComplaintStatus.ASSIGNED);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long closed = complaintRepository.countByStatus(ComplaintStatus.CLOSED);
        long slaBreached = complaintRepository.countBySlaBreached();
        long slaWarning = complaintRepository.countBySlaWarning();

        // Calculate avg resolution time in-memory (avoids DB-specific DATEDIFF differences)
        Double avgHours = calcAvgResolutionHours();
        Double avgRating = complaintRepository.avgStudentRating();

        // SLA compliance: (resolved + closed without breach) / total * 100
        long resolvedAndClosed = resolved + closed;
        double slaCompliance = total > 0 ? Math.round((resolvedAndClosed - slaBreached) * 100.0 / Math.max(1, resolvedAndClosed) * 10) / 10.0 : 100.0;

        // Aggregations
        Map<String, Long> byCategory = toMap(complaintRepository.countByCategory());
        Map<String, Long> byDepartment = toMap(complaintRepository.countByDepartment());
        Map<String, Long> byPriority = toMap(complaintRepository.countByPriority());
        Map<String, Long> byLocation = toMapTop5(complaintRepository.countByLocation());
        Map<String, Long> bySlaStatus = toMap(complaintRepository.countBySlaStatus());

        // Monthly trend for current year
        int year = LocalDate.now().getYear();
        List<AnalyticsResponse.MonthlyTrend> monthlyTrend = buildMonthlyTrend(year);

        // Staff stats
        List<AnalyticsResponse.StaffStat> staffStats = buildStaffStats();

        return AnalyticsResponse.builder()
                .totalComplaints(total)
                .openComplaints(open)
                .assignedComplaints(assigned)
                .inProgressComplaints(inProgress)
                .resolvedComplaints(resolved)
                .closedComplaints(closed)
                .slaBreached(slaBreached)
                .slaWarning(slaWarning)
                .avgResolutionHours(avgHours)
                .avgStudentRating(avgRating)
                .slaCompliancePercent(slaCompliance)
                .byCategory(byCategory)
                .byDepartment(byDepartment)
                .byPriority(byPriority)
                .byLocation(byLocation)
                .bySlaStatus(bySlaStatus)
                .monthlyTrend(monthlyTrend)
                .staffStats(staffStats)
                .build();
    }

    private Map<String, Long> toMap(List<Object[]> rows) {
        Map<String, Long> map = new LinkedHashMap<>();
        if (rows == null) return map;
        for (Object[] row : rows) {
            String key = row[0] != null ? row[0].toString() : "Unknown";
            Long val = row[1] instanceof Long ? (Long) row[1] : ((Number) row[1]).longValue();
            map.put(key, val);
        }
        return map;
    }

    private Map<String, Long> toMapTop5(List<Object[]> rows) {
        Map<String, Long> all = toMap(rows);
        return all.entrySet().stream()
                .limit(5)
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (e1, e2) -> e1, LinkedHashMap::new));
    }

    private List<AnalyticsResponse.MonthlyTrend> buildMonthlyTrend(int year) {
        List<Object[]> rows = complaintRepository.monthlyTrend(year);
        Map<Integer, Long> monthData = new HashMap<>();
        if (rows != null) {
            for (Object[] row : rows) {
                int month = ((Number) row[0]).intValue();
                long count = ((Number) row[1]).longValue();
                monthData.put(month, count);
            }
        }
        List<AnalyticsResponse.MonthlyTrend> trends = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            trends.add(AnalyticsResponse.MonthlyTrend.builder()
                    .month(m)
                    .monthName(Month.of(m).name().substring(0, 3))
                    .count(monthData.getOrDefault(m, 0L))
                    .build());
        }
        return trends;
    }

    private List<AnalyticsResponse.StaffStat> buildStaffStats() {
        List<Object[]> rows = complaintRepository.staffResolutionStats();
        List<AnalyticsResponse.StaffStat> stats = new ArrayList<>();
        if (rows == null) return stats;
        for (Object[] row : rows) {
            String name = row[0] != null ? row[0].toString() : "Unknown";
            long count = row[1] instanceof Long ? (Long) row[1] : ((Number) row[1]).longValue();
            Double avgHrs = row.length > 2 && row[2] != null ? Math.round(((Number) row[2]).doubleValue() / 60.0 * 10) / 10.0 : null;
            stats.add(AnalyticsResponse.StaffStat.builder()
                    .staffName(name)
                    .resolved(count)
                    .avgResolutionHours(avgHrs)
                    .build());
        }
        return stats;
    }

    private Double calcAvgResolutionHours() {
        List<com.campus.intelligence.entity.Complaint> resolved = complaintRepository.findResolvedComplaints();
        if (resolved.isEmpty()) return null;
        double totalHours = resolved.stream()
                .filter(c -> c.getResolvedAt() != null && c.getCreatedAt() != null)
                .mapToDouble(c -> java.time.Duration.between(c.getCreatedAt(), c.getResolvedAt()).toMinutes() / 60.0)
                .sum();
        long count = resolved.stream()
                .filter(c -> c.getResolvedAt() != null && c.getCreatedAt() != null).count();
        return count > 0 ? Math.round(totalHours / count * 10) / 10.0 : null;
    }
}
