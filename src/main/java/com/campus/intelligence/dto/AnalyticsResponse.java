package com.campus.intelligence.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;
import java.util.Map;

@Data @Builder
public class AnalyticsResponse {
    private long totalComplaints;
    private long openComplaints;
    private long assignedComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private long closedComplaints;
    private long slaBreached;
    private long slaWarning;
    private Double avgResolutionHours;
    private Double avgStudentRating;
    private Double slaCompliancePercent;

    private Map<String, Long> byCategory;
    private Map<String, Long> byDepartment;
    private Map<String, Long> byPriority;
    private Map<String, Long> byLocation;
    private Map<String, Long> bySlaStatus;
    private List<MonthlyTrend> monthlyTrend;
    private List<StaffStat> staffStats;

    @Data @Builder
    public static class MonthlyTrend {
        private int month;
        private String monthName;
        private long count;
    }

    @Data @Builder
    public static class StaffStat {
        private String staffName;
        private long resolved;
        private Double avgResolutionHours;
    }
}
