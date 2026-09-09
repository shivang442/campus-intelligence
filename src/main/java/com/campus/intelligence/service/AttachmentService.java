package com.campus.intelligence.service;

import com.campus.intelligence.entity.Attachment;
import com.campus.intelligence.entity.Complaint;
import com.campus.intelligence.entity.User;
import com.campus.intelligence.exception.BadRequestException;
import com.campus.intelligence.exception.ResourceNotFoundException;
import com.campus.intelligence.repository.AttachmentRepository;
import com.campus.intelligence.repository.ComplaintRepository;
import com.campus.intelligence.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class AttachmentService {

    private static final Logger log = LoggerFactory.getLogger(AttachmentService.class);

    @Autowired private AttachmentRepository attachmentRepository;
    @Autowired private ComplaintRepository complaintRepository;
    @Autowired private UserRepository userRepository;

    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;

    private static final List<String> ALLOWED_TYPES = List.of(
            "image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "text/plain"
    );

    public Attachment storeFile(MultipartFile file, Long complaintId, String attachmentType, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint #" + complaintId + " not found"));

        if (file.isEmpty()) {
            throw new BadRequestException("File cannot be empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("File type not allowed. Allowed types: JPEG, PNG, GIF, WEBP, PDF, TXT");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new BadRequestException("File size exceeds 10MB limit");
        }

        try {
            Path targetDir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(targetDir);

            String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "attachment");
            String fileExtension = "";
            int extIdx = originalName.lastIndexOf('.');
            if (extIdx > 0) {
                fileExtension = originalName.substring(extIdx);
            }

            String storedFileName = UUID.randomUUID().toString() + fileExtension;
            Path targetPath = targetDir.resolve(storedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            Attachment attachment = Attachment.builder()
                    .fileName(storedFileName)
                    .originalName(originalName)
                    .fileType(contentType)
                    .fileSize(file.getSize())
                    .filePath(targetPath.toString())
                    .attachmentType(attachmentType != null ? attachmentType : "EVIDENCE")
                    .complaint(complaint)
                    .uploadedBy(user)
                    .build();

            return attachmentRepository.save(attachment);
        } catch (IOException e) {
            log.error("Failed to store file", e);
            throw new BadRequestException("Could not store file. Please try again.");
        }
    }

    @Transactional(readOnly = true)
    public Resource loadFileAsResource(Long attachmentId) {
        Attachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found: " + attachmentId));
        try {
            Path filePath = Paths.get(attachment.getFilePath()).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new ResourceNotFoundException("File not found on server");
            }
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("File not found on server");
        }
    }

    @Transactional(readOnly = true)
    public Attachment getAttachment(Long attachmentId) {
        return attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found: " + attachmentId));
    }
}
