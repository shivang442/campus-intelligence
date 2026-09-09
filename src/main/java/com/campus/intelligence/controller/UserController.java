package com.campus.intelligence.controller;

import com.campus.intelligence.dto.ApiResponse;
import com.campus.intelligence.entity.RoleName;
import com.campus.intelligence.entity.User;
import com.campus.intelligence.repository.DepartmentRepository;
import com.campus.intelligence.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired private UserRepository userRepository;
    @Autowired private DepartmentRepository departmentRepository;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new com.campus.intelligence.exception.ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    @GetMapping("/staff")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getStaffList(
            @RequestParam(required = false) Long departmentId) {
        List<User> staffList;
        if (departmentId != null) {
            staffList = userRepository.findByRoleNameAndDepartmentId(RoleName.ROLE_STAFF, departmentId);
        } else {
            staffList = userRepository.findByRoleName(RoleName.ROLE_STAFF);
        }

        List<Map<String, Object>> result = staffList.stream().map(s -> Map.<String, Object>of(
                "id", s.getId(),
                "name", s.getName(),
                "email", s.getEmail(),
                "department", s.getDepartment() != null ? s.getDepartment().getName() : "General"
        )).toList();

        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
