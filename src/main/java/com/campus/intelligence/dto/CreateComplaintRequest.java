package com.campus.intelligence.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateComplaintRequest {
    @NotBlank @Size(min = 5, max = 200)
    private String title;

    @NotBlank @Size(min = 10, max = 5000)
    private String description;

    @NotBlank
    private String location;

    @NotNull
    private Long categoryId;

    @Min(1) @Max(1000)
    private int affectedUsers = 1;

    @NotBlank
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL
}
