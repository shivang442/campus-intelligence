package com.campus.intelligence.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CommentRequest {
    @NotBlank @Size(min = 1, max = 2000)
    private String content;

    private boolean internal = false;
}
