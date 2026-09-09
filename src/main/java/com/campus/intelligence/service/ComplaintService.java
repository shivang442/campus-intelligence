package com.campus.intelligence.service;

import com.campus.intelligence.dto.*;
import com.campus.intelligence.entity.*;
import com.campus.intelligence.exception.*;
import com.campus.intelligence.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ComplaintService {

    @Autowired private ComplaintRepository complaintRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private ComplaintStatusHistoryRepository historyRepository;
    @Autowired private CommentRepository commentRepository;
    @Autowired private ResolutionFeedbackRepository feedbackRepository;
    @Autowired private PriorityScoringService priorityScorer;
    @Autowired private DepartmentAssignmentService deptAssignmentService;
    @Autowired private SlaManagementService slaService;
    @Autowired private DuplicateDetectionService duplicateDetectionService;
    @Autowired private NotificationService notificationService;

    public ComplaintResponse createComplaint(CreateComplaintRequest req, String studentEmail) {
        User student = findUserByEmail(studentEmail);
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        // Calculate priority
        int score = priorityScorer.calculateScore(req.getAffectedUsers(), req.getSeverity(), category);
        Priority priority = priorityScorer.mapToPriority(score);

        // Determine department
        var department = deptAssignmentService.assignDepartment(req.getTitle(), req.getDescription(), category)
                .orElse(null);

        // Calculate SLA deadline
        LocalDateTime slaDeadline = slaService.calculateDeadline(priority);

        Complaint complaint = Complaint.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .location(req.getLocation())
                .affectedUsers(req.getAffectedUsers())
                .severity(req.getSeverity())
                .status(ComplaintStatus.OPEN)
                .priority(priority)
                .priorityScore(score)
                .slaStatus(SlaStatus.WITHIN_SLA)
                .slaDeadline(slaDeadline)
                .student(student)
                .department(department)
                .category(category)
                .canReopen(true)
                .build();

        complaint = complaintRepository.save(complaint);

        // Record status history
        recordStatusChange(complaint, null, ComplaintStatus.OPEN, "Complaint submitted", student);

        // Detect duplicates asynchronously (same thread, fast)
        duplicateDetectionService.detectAndFlagDuplicates(complaint);

        // Notify student and admins
        notificationService.send(student,
                "Complaint Submitted #" + complaint.getId(),
                "Your complaint \"" + complaint.getTitle() + "\" has been submitted. Priority: " + priority,
                "COMPLAINT_CREATED", complaint.getId(), "COMPLAINT");
        notificationService.sendToAdmins(
                "New Complaint #" + complaint.getId(),
                "New " + priority + " priority complaint: \"" + complaint.getTitle() + "\"",
                "COMPLAINT_CREATED", complaint.getId());

        return toResponse(complaint, true);
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getMyComplaints(String email, Pageable pageable) {
        User user = findUserByEmail(email);
        return complaintRepository.findByStudentIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(c -> toResponse(c, false));
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getAssignedComplaints(String email, Pageable pageable) {
        User user = findUserByEmail(email);
        return complaintRepository.findByAssignedToIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(c -> toResponse(c, false));
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getAllComplaints(
            String status, String priority, String department, String category,
            String slaStatus, Long assignedToId, Pageable pageable) {

        Specification<Complaint> spec = Specification.where(null);
        if (status != null && !status.isBlank()) {
            spec = spec.and((root, q, cb) ->
                    cb.equal(root.get("status"), ComplaintStatus.valueOf(status)));
        }
        if (priority != null && !priority.isBlank()) {
            spec = spec.and((root, q, cb) ->
                    cb.equal(root.get("priority"), Priority.valueOf(priority)));
        }
        if (department != null && !department.isBlank()) {
            spec = spec.and((root, q, cb) ->
                    cb.equal(root.get("department").get("name"), department));
        }
        if (category != null && !category.isBlank()) {
            spec = spec.and((root, q, cb) ->
                    cb.equal(root.get("category").get("name"), category));
        }
        if (slaStatus != null && !slaStatus.isBlank()) {
            spec = spec.and((root, q, cb) ->
                    cb.equal(root.get("slaStatus"), SlaStatus.valueOf(slaStatus)));
        }
        if (assignedToId != null) {
            spec = spec.and((root, q, cb) ->
                    cb.equal(root.get("assignedTo").get("id"), assignedToId));
        }

        return complaintRepository.findAll(spec, pageable).map(c -> toResponse(c, false));
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(Long id, String email) {
        Complaint c = findComplaint(id);
        User user = findUserByEmail(email);
        // Students can only view their own
        boolean isAdmin = hasRole(user, "ROLE_ADMIN");
        boolean isStaff = hasRole(user, "ROLE_STAFF");
        if (!isAdmin && !isStaff && !c.getStudent().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
        return toResponse(c, true);
    }

    public ComplaintResponse assignComplaint(Long id, AssignRequest req, String adminEmail) {
        Complaint complaint = findComplaint(id);
        User staff = userRepository.findById(req.getStaffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found"));
        User admin = findUserByEmail(adminEmail);

        ComplaintStatus prevStatus = complaint.getStatus();
        complaint.setAssignedTo(staff);
        if (complaint.getStatus() == ComplaintStatus.OPEN || complaint.getStatus() == ComplaintStatus.REOPENED) {
            complaint.setStatus(ComplaintStatus.ASSIGNED);
        }
        complaint = complaintRepository.save(complaint);

        if (prevStatus != complaint.getStatus()) {
            recordStatusChange(complaint, prevStatus, complaint.getStatus(),
                    req.getNote() != null ? req.getNote() : "Assigned to " + staff.getName(), admin);
        }

        notificationService.send(staff,
                "Complaint Assigned #" + complaint.getId(),
                "You have been assigned complaint: \"" + complaint.getTitle() + "\" (Priority: " + complaint.getPriority() + ")",
                "ASSIGNED", complaint.getId(), "COMPLAINT");
        notificationService.send(complaint.getStudent(),
                "Complaint Assigned #" + complaint.getId(),
                "Your complaint has been assigned to " + staff.getName(),
                "ASSIGNED", complaint.getId(), "COMPLAINT");

        return toResponse(complaint, false);
    }

    public ComplaintResponse updateStatus(Long id, UpdateStatusRequest req, String userEmail) {
        Complaint complaint = findComplaint(id);
        User user = findUserByEmail(userEmail);
        ComplaintStatus newStatus = ComplaintStatus.valueOf(req.getStatus());
        ComplaintStatus oldStatus = complaint.getStatus();

        // Validate staff owns this complaint or is admin
        boolean isAdmin = hasRole(user, "ROLE_ADMIN");
        boolean isStaff = hasRole(user, "ROLE_STAFF");
        if (!isAdmin && !(isStaff && complaint.getAssignedTo() != null && complaint.getAssignedTo().getId().equals(user.getId()))) {
            throw new AccessDeniedException("Only the assigned staff or admin can update status");
        }

        complaint.setStatus(newStatus);
        if (newStatus == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now());
            complaint.setResolutionNote(req.getNote());
            slaService.markResolvedSlaStatus(complaint);
        } else if (newStatus == ComplaintStatus.CLOSED) {
            complaint.setClosedAt(LocalDateTime.now());
        }
        complaint = complaintRepository.save(complaint);
        recordStatusChange(complaint, oldStatus, newStatus, req.getNote(), user);

        // Notify student
        notificationService.send(complaint.getStudent(),
                "Status Updated #" + complaint.getId(),
                "Your complaint status changed to: " + newStatus,
                "STATUS_CHANGED", complaint.getId(), "COMPLAINT");

        return toResponse(complaint, false);
    }

    public ComplaintResponse resolveComplaint(Long id, String note, String userEmail) {
        UpdateStatusRequest req = new UpdateStatusRequest();
        req.setStatus("RESOLVED");
        req.setNote(note);
        return updateStatus(id, req, userEmail);
    }

    public ComplaintResponse reopenComplaint(Long id, String userEmail) {
        Complaint complaint = findComplaint(id);
        User student = findUserByEmail(userEmail);

        if (!complaint.getStudent().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only the student who submitted this complaint can reopen it");
        }
        if (complaint.getStatus() != ComplaintStatus.RESOLVED && complaint.getStatus() != ComplaintStatus.CLOSED) {
            throw new BadRequestException("Can only reopen RESOLVED or CLOSED complaints");
        }
        if (!complaint.isCanReopen()) {
            throw new BadRequestException("This complaint cannot be reopened");
        }

        ComplaintStatus oldStatus = complaint.getStatus();
        complaint.setStatus(ComplaintStatus.REOPENED);
        complaint.setResolvedAt(null);
        complaint.setSlaDeadline(slaService.calculateDeadline(complaint.getPriority()));
        complaint.setSlaStatus(SlaStatus.WITHIN_SLA);
        complaint.setSlaWarningSent(false);
        complaint.setSlaBreachSent(false);
        complaint.setCanReopen(false); // Can only reopen once
        complaint = complaintRepository.save(complaint);
        recordStatusChange(complaint, oldStatus, ComplaintStatus.REOPENED, "Reopened by student", student);

        notificationService.sendToAdmins(
                "Complaint Reopened #" + complaint.getId(),
                "Student reopened complaint: \"" + complaint.getTitle() + "\"",
                "COMPLAINT_REOPENED", complaint.getId());

        return toResponse(complaint, false);
    }

    public ComplaintResponse escalateComplaint(Long id, String reason, String userEmail) {
        Complaint complaint = findComplaint(id);
        User user = findUserByEmail(userEmail);

        if (complaint.getStatus() == ComplaintStatus.RESOLVED || complaint.getStatus() == ComplaintStatus.CLOSED) {
            throw new BadRequestException("Resolved or closed complaints cannot be escalated");
        }

        complaint.setPriority(Priority.CRITICAL);
        complaint.setPriorityScore(100);
        complaint.setSeverity("CRITICAL");
        complaint.setSlaDeadline(LocalDateTime.now().plusHours(2));
        complaint.setSlaStatus(SlaStatus.WARNING);
        complaint.setSlaWarningSent(true);

        complaint = complaintRepository.save(complaint);
        recordStatusChange(complaint, complaint.getStatus(), complaint.getStatus(),
                "🚨 EMERGENCY ESCALATED: " + (reason != null ? reason : "Critical priority escalation requested"), user);

        String title = "🚨 EMERGENCY ESCALATED: Complaint #" + complaint.getId();
        String msg = "CRITICAL EMERGENCY ESCALATION on \"" + complaint.getTitle() + "\". Reason: " + (reason != null ? reason : "Safety/Urgent hazard");

        if (complaint.getAssignedTo() != null) {
            notificationService.send(complaint.getAssignedTo(), title, msg, "EMERGENCY_ESCALATED", complaint.getId(), "COMPLAINT");
        }
        notificationService.sendToAdmins(title, msg, "EMERGENCY_ESCALATED", complaint.getId());

        return toResponse(complaint, true);
    }

    public ComplaintResponse addComment(Long id, CommentRequest req, String userEmail) {
        Complaint complaint = findComplaint(id);
        User author = findUserByEmail(userEmail);

        boolean isAdmin = hasRole(author, "ROLE_ADMIN");
        boolean isStaff = hasRole(author, "ROLE_STAFF");

        // Only staff/admin can post internal notes
        if (req.isInternal() && !isAdmin && !isStaff) {
            throw new AccessDeniedException("Only staff/admin can post internal notes");
        }

        Comment comment = Comment.builder()
                .content(req.getContent())
                .internal(req.isInternal())
                .complaint(complaint)
                .author(author)
                .build();
        commentRepository.save(comment);

        // Notify relevant parties
        if (!complaint.getStudent().getId().equals(author.getId()) && !req.isInternal()) {
            notificationService.send(complaint.getStudent(),
                    "New Comment #" + complaint.getId(),
                    author.getName() + " commented on your complaint",
                    "COMMENT_ADDED", complaint.getId(), "COMPLAINT");
        }

        return toResponse(findComplaint(id), true);
    }

    public ComplaintResponse submitFeedback(Long id, FeedbackRequest req, String studentEmail) {
        Complaint complaint = findComplaint(id);
        User student = findUserByEmail(studentEmail);

        if (!complaint.getStudent().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only the complaint owner can submit feedback");
        }
        if (complaint.getStatus() != ComplaintStatus.RESOLVED && complaint.getStatus() != ComplaintStatus.CLOSED) {
            throw new BadRequestException("Feedback can only be submitted for RESOLVED or CLOSED complaints");
        }
        if (feedbackRepository.existsByComplaintId(id)) {
            throw new BadRequestException("Feedback has already been submitted for this complaint");
        }

        ResolutionFeedback feedback = ResolutionFeedback.builder()
                .rating(req.getRating())
                .feedback(req.getFeedback())
                .complaint(complaint)
                .student(student)
                .build();
        feedbackRepository.save(feedback);

        return toResponse(findComplaint(id), true);
    }

    public List<ComplaintResponse> getDuplicateFlagged() {
        return complaintRepository.findByDuplicateFlaggedTrueAndDuplicateReviewedFalse()
                .stream().map(c -> toResponse(c, false)).collect(Collectors.toList());
    }

    public ComplaintResponse reviewDuplicate(Long id, boolean isDuplicate, String adminEmail) {
        Complaint complaint = findComplaint(id);
        complaint.setDuplicateReviewed(true);
        if (!isDuplicate) {
            complaint.setDuplicateFlagged(false);
            complaint.setDuplicateSimilarityScore(null);
            complaint.setDuplicateOfId(null);
        }
        return toResponse(complaintRepository.save(complaint), false);
    }

    // ==============  MAPPING  ==============

    private ComplaintResponse toResponse(Complaint c, boolean includeDetails) {
        ComplaintResponse.ComplaintResponseBuilder b = ComplaintResponse.builder()
                .id(c.getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .location(c.getLocation())
                .affectedUsers(c.getAffectedUsers())
                .severity(c.getSeverity())
                .status(c.getStatus().name())
                .priority(c.getPriority().name())
                .priorityScore(c.getPriorityScore())
                .slaStatus(c.getSlaStatus() != null ? c.getSlaStatus().name() : null)
                .slaDeadline(c.getSlaDeadline())
                .duplicateFlagged(c.isDuplicateFlagged())
                .duplicateSimilarityScore(c.getDuplicateSimilarityScore())
                .duplicateOfId(c.getDuplicateOfId())
                .canReopen(c.isCanReopen())
                .resolutionNote(c.getResolutionNote())
                .resolvedAt(c.getResolvedAt())
                .closedAt(c.getClosedAt())
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt());

        if (c.getStudent() != null) {
            b.student(ComplaintResponse.UserSummary.builder()
                    .id(c.getStudent().getId()).name(c.getStudent().getName()).email(c.getStudent().getEmail()).build());
        }
        if (c.getAssignedTo() != null) {
            b.assignedTo(ComplaintResponse.UserSummary.builder()
                    .id(c.getAssignedTo().getId()).name(c.getAssignedTo().getName()).email(c.getAssignedTo().getEmail()).build());
        }
        if (c.getDepartment() != null) {
            b.department(ComplaintResponse.DeptSummary.builder()
                    .id(c.getDepartment().getId()).name(c.getDepartment().getName()).build());
        }
        if (c.getCategory() != null) {
            b.category(ComplaintResponse.CatSummary.builder()
                    .id(c.getCategory().getId()).name(c.getCategory().getName()).build());
        }
        if (c.getMasterIncident() != null) {
            b.masterIncident(ComplaintResponse.MasterIncidentSummary.builder()
                    .id(c.getMasterIncident().getId()).title(c.getMasterIncident().getTitle()).build());
        }
        if (c.getResolutionFeedback() != null) {
            b.resolutionFeedback(ComplaintResponse.ResolutionFeedbackDto.builder()
                    .rating(c.getResolutionFeedback().getRating())
                    .feedback(c.getResolutionFeedback().getFeedback())
                    .createdAt(c.getResolutionFeedback().getCreatedAt()).build());
        }

        if (includeDetails) {
            // Status history
            b.statusHistory(c.getStatusHistory().stream().map(h ->
                    ComplaintResponse.StatusHistoryDto.builder()
                            .id(h.getId())
                            .fromStatus(h.getFromStatus() != null ? h.getFromStatus().name() : null)
                            .toStatus(h.getToStatus().name())
                            .note(h.getNote())
                            .changedBy(h.getChangedBy() != null ? h.getChangedBy().getName() : "System")
                            .changedAt(h.getChangedAt())
                            .build()).collect(Collectors.toList()));

            // Comments (filter internal for students)
            b.comments(c.getComments().stream()
                    .filter(cm -> !cm.isInternal()) // public comments only in response
                    .map(cm -> ComplaintResponse.CommentDto.builder()
                            .id(cm.getId())
                            .content(cm.getContent())
                            .internal(cm.isInternal())
                            .authorName(cm.getAuthor().getName())
                            .createdAt(cm.getCreatedAt())
                            .build()).collect(Collectors.toList()));

            // Attachments
            b.attachments(c.getAttachments().stream().map(a ->
                    ComplaintResponse.AttachmentDto.builder()
                            .id(a.getId())
                            .originalName(a.getOriginalName())
                            .fileType(a.getFileType())
                            .fileSize(a.getFileSize())
                            .downloadUrl("/api/attachments/download/" + a.getId())
                            .attachmentType(a.getAttachmentType())
                            .createdAt(a.getCreatedAt())
                            .build()).collect(Collectors.toList()));
        }

        return b.build();
    }

    @Transactional(readOnly = true)
    public String exportComplaintsCsv() {
        List<Complaint> complaints = complaintRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,Title,Category,Department,Status,Priority,PriorityScore,SLAStatus,StudentEmail,AssignedStaff,CreatedAt,ResolvedAt\n");

        for (Complaint c : complaints) {
            sb.append(c.getId()).append(",")
              .append("\"").append(c.getTitle().replace("\"", "\"\"")).append("\",")
              .append("\"").append(c.getCategory() != null ? c.getCategory().getName() : "").append("\",")
              .append("\"").append(c.getDepartment() != null ? c.getDepartment().getName() : "").append("\",")
              .append(c.getStatus()).append(",")
              .append(c.getPriority()).append(",")
              .append(c.getPriorityScore()).append(",")
              .append(c.getSlaStatus()).append(",")
              .append("\"").append(c.getStudent() != null ? c.getStudent().getEmail() : "").append("\",")
              .append("\"").append(c.getAssignedTo() != null ? c.getAssignedTo().getEmail() : "").append("\",")
              .append(c.getCreatedAt() != null ? c.getCreatedAt().toString() : "").append(",")
              .append(c.getResolvedAt() != null ? c.getResolvedAt().toString() : "").append("\n");
        }
        return sb.toString();
    }

    private void recordStatusChange(Complaint c, ComplaintStatus from, ComplaintStatus to, String note, User changedBy) {
        ComplaintStatusHistory h = ComplaintStatusHistory.builder()
                .complaint(c)
                .fromStatus(from)
                .toStatus(to)
                .note(note)
                .changedBy(changedBy)
                .build();
        historyRepository.save(h);
    }

    private Complaint findComplaint(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint #" + id + " not found"));
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private boolean hasRole(User user, String roleName) {
        return user.getRoles().stream().anyMatch(r -> r.getName().name().equals(roleName));
    }
}
