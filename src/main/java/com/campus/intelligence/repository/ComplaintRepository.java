package com.campus.intelligence.repository;

import com.campus.intelligence.entity.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long>, JpaSpecificationExecutor<Complaint> {

    // Student view
    Page<Complaint> findByStudentIdOrderByCreatedAtDesc(Long studentId, Pageable pageable);

    // Staff view
    Page<Complaint> findByAssignedToIdOrderByCreatedAtDesc(Long staffId, Pageable pageable);

    // SLA check
    @Query("SELECT c FROM Complaint c WHERE c.status NOT IN ('RESOLVED','CLOSED') AND c.slaDeadline IS NOT NULL")
    List<Complaint> findActiveComplaintsWithSlaDeadline();

    // Duplicate detection - active complaints in same category
    @Query("SELECT c FROM Complaint c WHERE c.status NOT IN ('RESOLVED','CLOSED','CLOSED') AND c.id != :excludeId")
    List<Complaint> findActiveComplaintsExcluding(@Param("excludeId") Long excludeId);

    // Analytics
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.status = :status")
    Long countByStatus(@Param("status") ComplaintStatus status);

    @Query("SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.name")
    List<Object[]> countByCategory();

    @Query("SELECT c.department.name, COUNT(c) FROM Complaint c WHERE c.department IS NOT NULL GROUP BY c.department.name")
    List<Object[]> countByDepartment();

    @Query("SELECT c.priority, COUNT(c) FROM Complaint c GROUP BY c.priority")
    List<Object[]> countByPriority();

    @Query("SELECT c.location, COUNT(c) FROM Complaint c GROUP BY c.location ORDER BY COUNT(c) DESC")
    List<Object[]> countByLocation();

    @Query("SELECT MONTH(c.createdAt), COUNT(c) FROM Complaint c WHERE YEAR(c.createdAt) = :year GROUP BY MONTH(c.createdAt) ORDER BY MONTH(c.createdAt)")
    List<Object[]> monthlyTrend(@Param("year") int year);

    @Query("SELECT c.slaStatus, COUNT(c) FROM Complaint c GROUP BY c.slaStatus")
    List<Object[]> countBySlaStatus();

    @Query("SELECT c.assignedTo.name, COUNT(c) FROM Complaint c WHERE c.assignedTo IS NOT NULL AND c.resolvedAt IS NOT NULL GROUP BY c.assignedTo.id, c.assignedTo.name")
    List<Object[]> staffResolutionStats();

    @Query("SELECT AVG(rf.rating) FROM ResolutionFeedback rf")
    Double avgStudentRating();

    @Query("SELECT c FROM Complaint c WHERE c.resolvedAt IS NOT NULL")
    List<Complaint> findResolvedComplaints();

    // Duplicate flagged
    List<Complaint> findByDuplicateFlaggedTrueAndDuplicateReviewedFalse();

    // Recent complaints for duplicate check
    List<Complaint> findByCreatedAtAfterAndStatusNotIn(LocalDateTime after, List<ComplaintStatus> statuses);

    // Counts for dashboard
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.slaStatus = 'BREACHED'")
    Long countBySlaBreached();

    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.slaStatus = 'WARNING'")
    Long countBySlaWarning();

    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.slaStatus IN ('BREACHED', 'WARNING')")
    Long countSlaBreachedOrWarning();
}
