package com.campus.intelligence.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class FeedbackRequest {
    @Min(1) @Max(5)
    private int rating;

    @Size(max = 1000)
    private String feedback;
}
