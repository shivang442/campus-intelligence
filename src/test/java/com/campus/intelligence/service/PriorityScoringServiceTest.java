package com.campus.intelligence.service;

import com.campus.intelligence.entity.Category;
import com.campus.intelligence.entity.Priority;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PriorityScoringServiceTest {

    private PriorityScoringService priorityScorer;

    @BeforeEach
    void setUp() {
        priorityScorer = new PriorityScoringService();
    }

    @Test
    void testCriticalPriorityScoring() {
        Category highCat = Category.builder().name("ELECTRICITY").criticalityWeight(9).build();
        int score = priorityScorer.calculateScore(150, "CRITICAL", highCat);
        Priority priority = priorityScorer.mapToPriority(score);

        assertTrue(score >= 70, "High impact critical complaint should score 70+");
        assertEquals(Priority.HIGH, priority);
    }

    @Test
    void testLowPriorityScoring() {
        Category lowCat = Category.builder().name("OTHER").criticalityWeight(2).build();
        int score = priorityScorer.calculateScore(1, "LOW", lowCat);
        Priority priority = priorityScorer.mapToPriority(score);

        assertTrue(score <= 30, "Single user low severity complaint should score 30 or below");
        assertEquals(Priority.LOW, priority);
    }

    @Test
    void testMediumPriorityScoring() {
        Category medCat = Category.builder().name("CLEANLINESS").criticalityWeight(5).build();
        int score = priorityScorer.calculateScore(10, "MEDIUM", medCat);
        Priority priority = priorityScorer.mapToPriority(score);

        assertTrue(score > 30 && score <= 60, "10 users medium severity complaint should be MEDIUM priority");
        assertEquals(Priority.MEDIUM, priority);
    }
}
