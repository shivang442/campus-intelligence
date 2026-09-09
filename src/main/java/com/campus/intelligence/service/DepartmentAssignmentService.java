package com.campus.intelligence.service;

import com.campus.intelligence.entity.Category;
import com.campus.intelligence.entity.Department;
import com.campus.intelligence.repository.DepartmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Rule-based Department Assignment Engine.
 *
 * Maps complaint keywords/categories to departments.
 * Clean interface: replace assignDepartment() with an AI classifier later.
 *
 * Future integration point for Python ML Classification Service.
 */
@Service
public class DepartmentAssignmentService {

    @Autowired
    private DepartmentRepository departmentRepository;

    private static final Map<String, String> CATEGORY_DEPT_MAP = Map.ofEntries(
        Map.entry("INTERNET", "IT SUPPORT"),
        Map.entry("ELECTRICITY", "ELECTRICAL"),
        Map.entry("WATER", "MAINTENANCE"),
        Map.entry("CLEANLINESS", "MAINTENANCE"),
        Map.entry("HOSTEL", "HOSTEL"),
        Map.entry("SECURITY", "SECURITY"),
        Map.entry("TRANSPORT", "TRANSPORT"),
        Map.entry("LIBRARY", "LIBRARY"),
        Map.entry("CANTEEN", "CANTEEN"),
        Map.entry("ACADEMIC", "ACADEMIC"),
        Map.entry("ACCOUNTS", "ACCOUNTS"),
        Map.entry("OTHER", "MAINTENANCE")
    );

    // Keyword-based rules for text analysis
    private static final List<KeywordRule> KEYWORD_RULES = List.of(
        new KeywordRule(List.of("wifi", "internet", "network", "broadband", "connection", "online"), "IT SUPPORT"),
        new KeywordRule(List.of("electricity", "power", "light", "fan", "socket", "voltage", "electric"), "ELECTRICAL"),
        new KeywordRule(List.of("water", "leak", "pipe", "plumbing", "drainage", "flood", "bathroom", "toilet"), "MAINTENANCE"),
        new KeywordRule(List.of("clean", "garbage", "waste", "dirty", "hygiene", "sweeping", "dust"), "MAINTENANCE"),
        new KeywordRule(List.of("hostel", "room", "dorm", "dormitory", "block", "hall", "accommodation"), "HOSTEL"),
        new KeywordRule(List.of("security", "guard", "theft", "stolen", "safe", "cctv", "gate", "access"), "SECURITY"),
        new KeywordRule(List.of("bus", "transport", "vehicle", "auto", "route", "schedule", "travel"), "TRANSPORT"),
        new KeywordRule(List.of("library", "book", "journal", "reading", "catalog", "borrow"), "LIBRARY"),
        new KeywordRule(List.of("canteen", "food", "mess", "meal", "cafeteria", "eat", "lunch", "dinner"), "CANTEEN"),
        new KeywordRule(List.of("exam", "result", "grade", "faculty", "lecture", "class", "course", "attendance"), "ACADEMIC"),
        new KeywordRule(List.of("fee", "payment", "account", "scholarship", "refund", "challan"), "ACCOUNTS")
    );

    /**
     * Primary assignment method - can be replaced by AI classifier.
     */
    public Optional<Department> assignDepartment(String title, String description, Category category) {
        // Step 1: Try category-based assignment first
        if (category != null) {
            if (category.getDefaultDepartment() != null) {
                return Optional.of(category.getDefaultDepartment());
            }
            String mappedDeptName = CATEGORY_DEPT_MAP.get(category.getName().toUpperCase());
            if (mappedDeptName != null) {
                Optional<Department> dept = departmentRepository.findByNameIgnoreCase(mappedDeptName);
                if (dept.isPresent()) return dept;
            }
        }

        // Step 2: Keyword matching on title + description
        String combined = (title + " " + description).toLowerCase();
        for (KeywordRule rule : KEYWORD_RULES) {
            for (String keyword : rule.keywords()) {
                if (combined.contains(keyword)) {
                    Optional<Department> dept = departmentRepository.findByNameIgnoreCase(rule.department());
                    if (dept.isPresent()) return dept;
                }
            }
        }

        // Step 3: Default to MAINTENANCE
        return departmentRepository.findByNameIgnoreCase("MAINTENANCE");
    }

    private record KeywordRule(List<String> keywords, String department) {}
}
