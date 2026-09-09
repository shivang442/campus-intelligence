package com.campus.intelligence.service;

import com.campus.intelligence.entity.Category;
import com.campus.intelligence.entity.Complaint;
import com.campus.intelligence.entity.Priority;
import org.springframework.stereotype.Service;

/**
 * Smart Priority Scoring Engine
 *
 * Formula:
 *   Score = (affectedUsersScore * 0.25)
 *         + (severityScore * 0.35)
 *         + (categoryCriticality * 0.20)
 *         + (ageBonus * 0.10)
 *         + (locationFrequency * 0.10)
 *
 * Mapping:
 *   0-30   → LOW
 *   31-60  → MEDIUM
 *   61-80  → HIGH
 *   81-100 → CRITICAL
 *
 * This service is intentionally a clean interface so an ML model can replace it later.
 */
@Service
public class PriorityScoringService {

    /**
     * Calculate priority score for a new or updated complaint.
     * Returns score 0-100.
     */
    public int calculateScore(int affectedUsers, String severity, Category category) {
        int affectedUsersScore = scoreAffectedUsers(affectedUsers);
        int severityScore = scoreSeverity(severity);
        int categoryCriticality = category != null ? category.getCriticalityWeight() * 10 : 50;
        // Age bonus and location frequency are added at re-scoring time; initial = 0
        int ageBonus = 0;
        int locationFrequency = 0;

        double total = (affectedUsersScore * 0.25)
                     + (severityScore * 0.35)
                     + (categoryCriticality * 0.20)
                     + (ageBonus * 0.10)
                     + (locationFrequency * 0.10);

        return Math.min(100, Math.max(0, (int) total));
    }

    public Priority mapToPriority(int score) {
        if (score <= 30) return Priority.LOW;
        if (score <= 60) return Priority.MEDIUM;
        if (score <= 80) return Priority.HIGH;
        return Priority.CRITICAL;
    }

    private int scoreAffectedUsers(int users) {
        if (users >= 100) return 100;
        if (users >= 50) return 85;
        if (users >= 20) return 70;
        if (users >= 10) return 55;
        if (users >= 5) return 40;
        if (users >= 2) return 25;
        return 10;
    }

    private int scoreSeverity(String severity) {
        if (severity == null) return 50;
        return switch (severity.toUpperCase()) {
            case "CRITICAL" -> 100;
            case "HIGH" -> 75;
            case "MEDIUM" -> 50;
            case "LOW" -> 25;
            default -> 50;
        };
    }
}
