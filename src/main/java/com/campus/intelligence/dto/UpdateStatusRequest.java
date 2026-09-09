package com.campus.intelligence.dto;

import lombok.Data;

@Data
public class UpdateStatusRequest {
    private String status;
    private String note;
}
