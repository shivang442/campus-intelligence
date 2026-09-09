package com.campus.intelligence.controller;

import com.campus.intelligence.dto.*;
import com.campus.intelligence.entity.*;
import com.campus.intelligence.repository.*;
import com.campus.intelligence.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired private AnalyticsService analyticsService;
    @Autowired private ComplaintService complaintService;
    @Autowired private MasterIncidentService masterIncidentService;
    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private SlaConfigurationRepository slaConfigRepository;
    @Autowired private UserRepository userRepository;

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getAnalytics()));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportComplaintsCsv() {
        String csvData = complaintService.exportComplaintsCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=complaints_export.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvData);
    }

    @GetMapping("/duplicates")
    public ResponseEntity<ApiResponse<List<ComplaintResponse>>> getDuplicateFlagged() {
        return ResponseEntity.ok(ApiResponse.success(complaintService.getDuplicateFlagged()));
    }

    @PostMapping("/duplicates/{id}/review")
    public ResponseEntity<ApiResponse<ComplaintResponse>> reviewDuplicate(
            @PathVariable Long id,
            @RequestParam boolean confirm,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                complaintService.reviewDuplicate(id, confirm, userDetails.getUsername())));
    }

    // Master Incidents
    @GetMapping("/master-incidents")
    public ResponseEntity<ApiResponse<Page<MasterIncident>>> getMasterIncidents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(masterIncidentService.getAll(PageRequest.of(page, size))));
    }

    @PostMapping("/master-incidents")
    public ResponseEntity<ApiResponse<MasterIncident>> createMasterIncident(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        String title = (String) body.get("title");
        String description = (String) body.get("description");
        Long departmentId = body.get("departmentId") != null ? ((Number) body.get("departmentId")).longValue() : null;
        @SuppressWarnings("unchecked")
        List<Number> cids = (List<Number>) body.get("complaintIds");
        List<Long> complaintIds = cids != null ? cids.stream().map(Number::longValue).toList() : List.of();

        MasterIncident mi = masterIncidentService.create(title, description, departmentId, complaintIds, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(mi, "Master Incident created successfully"));
    }

    @PostMapping("/master-incidents/{id}/resolve")
    public ResponseEntity<ApiResponse<MasterIncident>> resolveMasterIncident(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        String note = body.getOrDefault("resolutionNote", "Master Incident Resolved");
        MasterIncident mi = masterIncidentService.resolve(id, note, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(mi, "Master Incident resolved and linked complaints closed"));
    }

    // Department Management
    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Department>>> getDepartments() {
        return ResponseEntity.ok(ApiResponse.success(departmentRepository.findAll()));
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiResponse<Department>> createDepartment(@RequestBody Department department) {
        Department saved = departmentRepository.save(department);
        return ResponseEntity.ok(ApiResponse.success(saved, "Department created"));
    }

    // Category Management
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Category>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(categoryRepository.findAll()));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<Category>> createCategory(@RequestBody Category category) {
        Category saved = categoryRepository.save(category);
        return ResponseEntity.ok(ApiResponse.success(saved, "Category created"));
    }

    // SLA Management
    @GetMapping("/sla")
    public ResponseEntity<ApiResponse<List<SlaConfiguration>>> getSlaConfigs() {
        return ResponseEntity.ok(ApiResponse.success(slaConfigRepository.findAll()));
    }

    @PutMapping("/sla/{id}")
    public ResponseEntity<ApiResponse<SlaConfiguration>> updateSlaConfig(
            @PathVariable Long id,
            @RequestBody SlaConfiguration req) {
        SlaConfiguration config = slaConfigRepository.findById(id)
                .orElseThrow(() -> new com.campus.intelligence.exception.ResourceNotFoundException("SLA config not found"));
        config.setResolutionHours(req.getResolutionHours());
        config.setWarningThresholdPercent(req.getWarningThresholdPercent());
        return ResponseEntity.ok(ApiResponse.success(slaConfigRepository.save(config), "SLA configuration updated"));
    }

    // User Management
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<User>>> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        if (role != null && !role.isBlank()) {
            RoleName roleName = RoleName.valueOf(role.startsWith("ROLE_") ? role : "ROLE_" + role.toUpperCase());
            return ResponseEntity.ok(ApiResponse.success(userRepository.findByRoleName(roleName, PageRequest.of(page, size))));
        }
        return ResponseEntity.ok(ApiResponse.success(userRepository.findAll(PageRequest.of(page, size))));
    }
}
