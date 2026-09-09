package com.campus.intelligence.service;

import com.campus.intelligence.entity.Notification;
import com.campus.intelligence.entity.User;
import com.campus.intelligence.repository.NotificationRepository;
import com.campus.intelligence.repository.UserRepository;
import com.campus.intelligence.dto.NotificationResponse;
import com.campus.intelligence.entity.RoleName;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    @Autowired private NotificationRepository notificationRepository;
    @Autowired private UserRepository userRepository;

    public void send(User recipient, String title, String message, String type, Long referenceId, String referenceType) {
        if (recipient == null) return;
        Notification n = Notification.builder()
                .recipient(recipient)
                .title(title)
                .message(message)
                .type(type)
                .referenceId(referenceId)
                .referenceType(referenceType)
                .read(false)
                .build();
        notificationRepository.save(n);
        log.info("Notification sent to {} [{}]: {}", recipient.getEmail(), type, title);
    }

    public void sendToAdmins(String title, String message, String type, Long referenceId) {
        List<User> admins = userRepository.findByRoleName(RoleName.ROLE_ADMIN);
        admins.forEach(admin -> send(admin, title, message, type, referenceId, "COMPLAINT"));
    }

    public Page<NotificationResponse> getNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toDto);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }

    public void markRead(Long notificationId, Long userId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new com.campus.intelligence.exception.ResourceNotFoundException("Notification not found"));
        if (!n.getRecipient().getId().equals(userId)) {
            throw new com.campus.intelligence.exception.BadRequestException("Not authorized");
        }
        n.setRead(true);
        notificationRepository.save(n);
    }

    public void markAllRead(Long userId) {
        notificationRepository.markAllReadForUser(userId);
    }

    private NotificationResponse toDto(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .read(n.isRead())
                .referenceId(n.getReferenceId())
                .referenceType(n.getReferenceType())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
