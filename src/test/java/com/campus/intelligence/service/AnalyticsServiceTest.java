package com.campus.intelligence.service;

import com.campus.intelligence.dto.AnalyticsResponse;
import com.campus.intelligence.entity.ComplaintStatus;
import com.campus.intelligence.repository.ComplaintRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@org.mockito.junit.jupiter.MockitoSettings(strictness = org.mockito.quality.Strictness.LENIENT)
class AnalyticsServiceTest {

    @Mock
    private ComplaintRepository complaintRepository;

    @InjectMocks
    private AnalyticsService analyticsService;

    @Test
    void testGetAnalyticsBasic() {
        when(complaintRepository.count()).thenReturn(10L);
        when(complaintRepository.countByStatus(ComplaintStatus.OPEN)).thenReturn(3L);
        when(complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS)).thenReturn(2L);
        when(complaintRepository.countByStatus(ComplaintStatus.RESOLVED)).thenReturn(4L);
        when(complaintRepository.countByStatus(ComplaintStatus.CLOSED)).thenReturn(1L);
        when(complaintRepository.countBySlaBreached()).thenReturn(1L);

        when(complaintRepository.countByCategory()).thenReturn(Collections.emptyList());
        when(complaintRepository.countByDepartment()).thenReturn(Collections.emptyList());
        when(complaintRepository.countByPriority()).thenReturn(Collections.emptyList());
        when(complaintRepository.countByLocation()).thenReturn(Collections.emptyList());
        when(complaintRepository.countBySlaStatus()).thenReturn(Collections.emptyList());
        when(complaintRepository.findResolvedComplaints()).thenReturn(Collections.emptyList());
        when(complaintRepository.monthlyTrend(anyInt())).thenReturn(Collections.emptyList());
        when(complaintRepository.staffResolutionStats()).thenReturn(Collections.emptyList());

        AnalyticsResponse response = analyticsService.getAnalytics();

        assertNotNull(response);
        assertEquals(10L, response.getTotalComplaints());
        assertEquals(3L, response.getOpenComplaints());
        assertEquals(4L, response.getResolvedComplaints());
    }
}
