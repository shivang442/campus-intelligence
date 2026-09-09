package com.campus.intelligence.repository;

import com.campus.intelligence.entity.MasterIncident;
import com.campus.intelligence.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface MasterIncidentRepository extends JpaRepository<MasterIncident, Long> {
    Page<MasterIncident> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<MasterIncident> findByStatus(ComplaintStatus status);
}
