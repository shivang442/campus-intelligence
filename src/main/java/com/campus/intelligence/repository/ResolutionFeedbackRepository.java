package com.campus.intelligence.repository;

import com.campus.intelligence.entity.ResolutionFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ResolutionFeedbackRepository extends JpaRepository<ResolutionFeedback, Long> {
    Optional<ResolutionFeedback> findByComplaintId(Long complaintId);
    boolean existsByComplaintId(Long complaintId);
}
