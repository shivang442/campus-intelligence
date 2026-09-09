package com.campus.intelligence.service;

import com.campus.intelligence.dto.ComplaintResponse;
import com.campus.intelligence.entity.*;
import com.campus.intelligence.exception.*;
import com.campus.intelligence.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class MasterIncidentService {

    @Autowired private MasterIncidentRepository masterIncidentRepository;
    @Autowired private ComplaintRepository complaintRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private NotificationService notificationService;

    public MasterIncident create(String title, String description, Long departmentId,
                                  List<Long> complaintIds, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        MasterIncident mi = MasterIncident.builder()
                .title(title)
                .description(description)
                .status(ComplaintStatus.OPEN)
                .priority(Priority.HIGH)
                .createdBy(admin)
                .build();
        mi = masterIncidentRepository.save(mi);

        // Link complaints
        MasterIncident finalMi = mi;
        int totalAffected = 0;
        for (Long cid : complaintIds) {
            Complaint c = complaintRepository.findById(cid).orElse(null);
            if (c != null) {
                c.setMasterIncident(finalMi);
                complaintRepository.save(c);
                totalAffected += c.getAffectedUsers();
                // Notify student
                notificationService.send(c.getStudent(),
                        "Master Incident Created",
                        "Your complaint #" + c.getId() + " is part of Master Incident: \"" + title + "\"",
                        "MASTER_INCIDENT_CREATED", finalMi.getId(), "MASTER_INCIDENT");
            }
        }
        mi.setAffectedUsersCount(totalAffected);
        return masterIncidentRepository.save(mi);
    }

    public Page<MasterIncident> getAll(Pageable pageable) {
        return masterIncidentRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public MasterIncident getById(Long id) {
        return masterIncidentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Master Incident not found: " + id));
    }

    public MasterIncident resolve(Long id, String resolutionNote, String adminEmail) {
        MasterIncident mi = getById(id);
        mi.setStatus(ComplaintStatus.RESOLVED);
        mi.setResolutionNote(resolutionNote);
        mi.setResolvedAt(LocalDateTime.now());

        // Resolve all linked complaints
        for (Complaint c : mi.getLinkedComplaints()) {
            if (c.getStatus() != ComplaintStatus.RESOLVED && c.getStatus() != ComplaintStatus.CLOSED) {
                c.setStatus(ComplaintStatus.RESOLVED);
                c.setResolvedAt(LocalDateTime.now());
                c.setResolutionNote("Resolved via Master Incident #" + mi.getId() + ": " + resolutionNote);
                complaintRepository.save(c);
                notificationService.send(c.getStudent(),
                        "Complaint Resolved #" + c.getId(),
                        "Your complaint was resolved as part of Master Incident \"" + mi.getTitle() + "\"",
                        "COMPLAINT_RESOLVED", c.getId(), "COMPLAINT");
            }
        }

        return masterIncidentRepository.save(mi);
    }
}
