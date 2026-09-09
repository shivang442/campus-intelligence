package com.campus.intelligence.service;

import com.campus.intelligence.entity.Complaint;
import com.campus.intelligence.entity.Priority;
import com.campus.intelligence.entity.SlaStatus;
import com.campus.intelligence.repository.ComplaintRepository;
import com.campus.intelligence.repository.SlaConfigurationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@org.mockito.junit.jupiter.MockitoSettings(strictness = org.mockito.quality.Strictness.LENIENT)
class SlaManagementServiceTest {

    @Mock
    private SlaConfigurationRepository slaConfigurationRepository;

    @Mock
    private ComplaintRepository complaintRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private SlaManagementService slaService;

    @Test
    void testGetResolutionHoursDefault() {
        when(slaConfigurationRepository.findByPriority(any())).thenReturn(Optional.empty());

        assertEquals(4, slaService.getResolutionHours(Priority.CRITICAL));
        assertEquals(8, slaService.getResolutionHours(Priority.HIGH));
        assertEquals(24, slaService.getResolutionHours(Priority.MEDIUM));
        assertEquals(72, slaService.getResolutionHours(Priority.LOW));
    }

    @Test
    void testCalculateDeadline() {
        when(slaConfigurationRepository.findByPriority(Priority.HIGH)).thenReturn(Optional.empty());

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime deadline = slaService.calculateDeadline(Priority.HIGH);

        assertNotNull(deadline);
        assertTrue(deadline.isAfter(now));
        assertTrue(deadline.isBefore(now.plusHours(9)));
    }

    @Test
    void testMarkResolvedSlaStatusWithinDeadline() {
        Complaint complaint = Complaint.builder()
                .slaDeadline(LocalDateTime.now().plusHours(2))
                .build();

        slaService.markResolvedSlaStatus(complaint);
        assertEquals(SlaStatus.RESOLVED_WITHIN_SLA, complaint.getSlaStatus());
    }

    @Test
    void testMarkResolvedSlaStatusAfterDeadline() {
        Complaint complaint = Complaint.builder()
                .slaDeadline(LocalDateTime.now().minusHours(1))
                .build();

        slaService.markResolvedSlaStatus(complaint);
        assertEquals(SlaStatus.RESOLVED_AFTER_SLA, complaint.getSlaStatus());
    }
}
