package com.campus.intelligence.controller;

import com.campus.intelligence.dto.*;
import com.campus.intelligence.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    @Autowired private ComplaintService complaintService;

    @PostMapping
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> createComplaint(
            @Valid @RequestBody CreateComplaintRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.createComplaint(request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Complaint created successfully"));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getMyComplaints(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal UserDetails userDetails) {
        Page<ComplaintResponse> complaints = complaintService.getMyComplaints(
                userDetails.getUsername(), PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping("/assigned")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getAssignedComplaints(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal UserDetails userDetails) {
        Page<ComplaintResponse> complaints = complaintService.getAssignedComplaints(
                userDetails.getUsername(), PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getAllComplaints(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String slaStatus,
            @RequestParam(required = false) Long assignedToId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ComplaintResponse> complaints = complaintService.getAllComplaints(
                status, priority, department, category, slaStatus, assignedToId,
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ComplaintResponse>> getComplaintById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.getComplaintById(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> assignComplaint(
            @PathVariable Long id,
            @RequestBody AssignRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.assignComplaint(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Complaint assigned successfully"));
    }

    @PostMapping("/{id}/status")
    @PreAuthorize("hasRole('STAFF') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.updateStatus(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Status updated successfully"));
    }

    @PostMapping("/{id}/resolve")
    @PreAuthorize("hasRole('STAFF') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> resolveComplaint(
            @PathVariable Long id,
            @RequestParam(required = false) String note,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.resolveComplaint(id, note, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Complaint resolved successfully"));
    }

    @PostMapping("/{id}/reopen")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> reopenComplaint(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.reopenComplaint(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Complaint reopened successfully"));
    }

    @PostMapping("/{id}/escalate")
    public ResponseEntity<ApiResponse<ComplaintResponse>> escalateComplaint(
            @PathVariable Long id,
            @RequestParam(required = false) String reason,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.escalateComplaint(id, reason, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Emergency escalation logged! Priority set to CRITICAL."));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<ComplaintResponse>> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.addComment(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Comment added successfully"));
    }

    @PostMapping("/{id}/feedback")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> submitFeedback(
            @PathVariable Long id,
            @Valid @RequestBody FeedbackRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        ComplaintResponse response = complaintService.submitFeedback(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(response, "Resolution feedback submitted"));
    }
}
