package com.campus.intelligence.service;

import com.campus.intelligence.entity.*;
import com.campus.intelligence.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

/**
 * SLA Management Service
 *
 * Default SLA:
 *   CRITICAL → 4 hours
 *   HIGH     → 8 hours
 *   MEDIUM   → 24 hours
 *   LOW      → 72 hours
 *
 * Warning threshold: <20% of SLA time remaining
 *
 * Scheduler runs every 5 minutes to check active complaints.
 */
@Service
public class SlaManagementService {

    private static final Logger log = LoggerFactory.getLogger(SlaManagementService.class);

    @Autowired private ComplaintRepository complaintRepository;
    @Autowired private SlaConfigurationRepository slaConfigurationRepository;
    @Autowired private NotificationService notificationService;

    public LocalDateTime calculateDeadline(Priority priority) {
        int hours = getResolutionHours(priority);
        return LocalDateTime.now().plusHours(hours);
    }

    public int getResolutionHours(Priority priority) {
        return slaConfigurationRepository.findByPriority(priority)
                .map(SlaConfiguration::getResolutionHours)
                .orElseGet(() -> switch (priority) {
                    case CRITICAL -> 4;
                    case HIGH -> 8;
                    case MEDIUM -> 24;
                    case LOW -> 72;
                });
    }

    /**
     * Scheduled SLA check - runs every 5 minutes.
     * Backend owns SLA monitoring; frontend does NOT need to poll.
     */
    @Scheduled(cron = "${app.sla.check-cron:0 */5 * * * *}")
    @Transactional
    public void checkSlaDeadlines() {
        log.debug("Running SLA check...");
        List<Complaint> activeComplaints = complaintRepository.findActiveComplaintsWithSlaDeadline();

        for (Complaint complaint : activeComplaints) {
            if (complaint.getSlaDeadline() == null) continue;

            LocalDateTime now = LocalDateTime.now();
            LocalDateTime deadline = complaint.getSlaDeadline();
            int totalHours = getResolutionHours(complaint.getPriority());
            long totalMinutes = totalHours * 60L;
            long remainingMinutes = ChronoUnit.MINUTES.between(now, deadline);

            if (remainingMinutes <= 0) {
                // SLA Breached
                if (!complaint.isSlaBreachSent()) {
                    complaint.setSlaStatus(SlaStatus.BREACHED);
                    complaint.setSlaBreachSent(true);
                    complaintRepository.save(complaint);
                    sendSlaBreachNotifications(complaint);
                }
            } else {
                double remainingPercent = (remainingMinutes * 100.0) / totalMinutes;
                if (remainingPercent <= 20 && !complaint.isSlaWarningSent()) {
                    // SLA Warning
                    complaint.setSlaStatus(SlaStatus.WARNING);
                    complaint.setSlaWarningSent(true);
                    complaintRepository.save(complaint);
                    sendSlaWarningNotifications(complaint);
                } else if (remainingPercent > 20 && complaint.getSlaStatus() == SlaStatus.WITHIN_SLA) {
                    // Still fine, no update needed
                }
            }
        }
    }

    private void sendSlaWarningNotifications(Complaint complaint) {
        String title = "⚠️ SLA Warning: Complaint #" + complaint.getId();
        String msg = "Complaint \"" + complaint.getTitle() + "\" is approaching its SLA deadline. Less than 20% time remaining.";

        if (complaint.getAssignedTo() != null) {
            notificationService.send(complaint.getAssignedTo(), title, msg, "SLA_WARNING", complaint.getId(), "COMPLAINT");
        }
        notificationService.sendToAdmins(title, msg, "SLA_WARNING", complaint.getId());
        log.warn("SLA WARNING for complaint #{}", complaint.getId());
    }

    private void sendSlaBreachNotifications(Complaint complaint) {
        String title = "🚨 SLA BREACHED: Complaint #" + complaint.getId();
        String msg = "Complaint \"" + complaint.getTitle() + "\" has exceeded its SLA deadline and is now overdue!";

        if (complaint.getAssignedTo() != null) {
            notificationService.send(complaint.getAssignedTo(), title, msg, "SLA_BREACH", complaint.getId(), "COMPLAINT");
        }
        notificationService.sendToAdmins(title, msg, "SLA_BREACH", complaint.getId());
        log.error("SLA BREACHED for complaint #{}", complaint.getId());
    }

    public void markResolvedSlaStatus(Complaint complaint) {
        if (complaint.getSlaDeadline() == null) return;
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(complaint.getSlaDeadline())) {
            complaint.setSlaStatus(SlaStatus.RESOLVED_WITHIN_SLA);
        } else {
            complaint.setSlaStatus(SlaStatus.RESOLVED_AFTER_SLA);
        }
    }
}
