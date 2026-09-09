package com.campus.intelligence.service;

import com.campus.intelligence.entity.Category;
import com.campus.intelligence.entity.Department;
import com.campus.intelligence.repository.DepartmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@org.mockito.junit.jupiter.MockitoSettings(strictness = org.mockito.quality.Strictness.LENIENT)
class DepartmentAssignmentServiceTest {

    @Mock
    private DepartmentRepository departmentRepository;

    @InjectMocks
    private DepartmentAssignmentService deptService;

    @BeforeEach
    void setUp() {
        when(departmentRepository.findByNameIgnoreCase(anyString()))
                .thenAnswer(inv -> Optional.of(Department.builder().name(inv.getArgument(0)).build()));
    }

    @Test
    void testCategoryBasedAssignment() {
        Department itDept = Department.builder().name("IT SUPPORT").build();
        Category cat = Category.builder().name("INTERNET").defaultDepartment(itDept).build();

        Optional<Department> result = deptService.assignDepartment("Slow speed", "Speed is low", cat);
        assertTrue(result.isPresent());
        assertEquals("IT SUPPORT", result.get().getName());
    }

    @Test
    void testKeywordBasedAssignmentForElectricity() {
        Optional<Department> result = deptService.assignDepartment("Socket not working", "Electric socket in room 201 has short circuit", null);
        assertTrue(result.isPresent());
        assertEquals("ELECTRICAL", result.get().getName());
    }
}
