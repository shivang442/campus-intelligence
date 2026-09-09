package com.campus.intelligence.controller;

import com.campus.intelligence.dto.ApiResponse;
import com.campus.intelligence.entity.Attachment;
import com.campus.intelligence.service.AttachmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/attachments")
public class AttachmentController {

    @Autowired private AttachmentService attachmentService;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("complaintId") Long complaintId,
            @RequestParam(value = "type", defaultValue = "EVIDENCE") String type,
            @AuthenticationPrincipal UserDetails userDetails) {

        Attachment attachment = attachmentService.storeFile(file, complaintId, type, userDetails.getUsername());

        Map<String, Object> data = Map.of(
                "id", attachment.getId(),
                "fileName", attachment.getOriginalName(),
                "fileType", attachment.getFileType(),
                "fileSize", attachment.getFileSize(),
                "downloadUrl", "/api/attachments/download/" + attachment.getId()
        );

        return ResponseEntity.ok(ApiResponse.success(data, "File uploaded successfully"));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        Attachment attachment = attachmentService.getAttachment(id);
        Resource resource = attachmentService.loadFileAsResource(id);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(attachment.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + attachment.getOriginalName() + "\"")
                .body(resource);
    }
}
