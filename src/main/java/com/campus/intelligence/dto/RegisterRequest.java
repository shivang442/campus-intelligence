package com.campus.intelligence.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank @Size(min = 2, max = 100)
    private String name;

    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 8, max = 100)
    private String password;

    private String phone;
    private String studentId;
    private String role; // "STUDENT" (default) or "STAFF" - Admin creates staff via admin endpoint
}
