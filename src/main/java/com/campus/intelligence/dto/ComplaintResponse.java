package com.campus.intelligence.dto;

import com.campus.intelligence.entity.*;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class ComplaintResponse {
    private Long id;
    private String title;
    private String description;
    private String location;
    private int affectedUsers;
    private String severity;
    private String status;
    private String priority;
    private int priorityScore;
    private String slaStatus;
    private LocalDateTime slaDeadline;
    private boolean duplicateFlagged;
    private Double duplicateSimilarityScore;
    private Long duplicateOfId;
    private boolean canReopen;
    private String resolutionNote;
    private LocalDateTime resolvedAt;
    private LocalDateTime closedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Nested summaries
    private UserSummary student;
    private UserSummary assignedTo;
    private DeptSummary department;
    private CatSummary category;
    private MasterIncidentSummary masterIncident;
    private ResolutionFeedbackDto resolutionFeedback;
    private List<StatusHistoryDto> statusHistory;
    private List<CommentDto> comments;
    private List<AttachmentDto> attachments;

    @Data @Builder
    public static class UserSummary {
        private Long id;
        private String name;
        private String email;
    }

    @Data @Builder
    public static class DeptSummary {
        private Long id;
        private String name;
    }

    @Data @Builder
    public static class CatSummary {
        private Long id;
        private String name;
    }

    @Data @Builder
    public static class MasterIncidentSummary {
        private Long id;
        private String title;
    }

    @Data @Builder
    public static class StatusHistoryDto {
        private Long id;
        private String fromStatus;
        private String toStatus;
        private String note;
        private String changedBy;
        private LocalDateTime changedAt;
    }

    @Data @Builder
    public static class CommentDto {
        private Long id;
        private String content;
        private boolean internal;
        private String authorName;
        private String authorRole;
        private LocalDateTime createdAt;
    }

    @Data @Builder
    public static class AttachmentDto {
        private Long id;
        private String originalName;
        private String fileType;
        private Long fileSize;
        private String downloadUrl;
        private String attachmentType;
        private LocalDateTime createdAt;
    }

    @Data @Builder
    public static class ResolutionFeedbackDto {
        private int rating;
        private String feedback;
        private LocalDateTime createdAt;
    }
}
