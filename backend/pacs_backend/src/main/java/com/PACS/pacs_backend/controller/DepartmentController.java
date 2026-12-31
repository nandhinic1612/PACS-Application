package com.PACS.pacs_backend.controller;

import com.PACS.pacs_backend.dto.DepartmentDto;
import com.PACS.pacs_backend.entity.Department;
import com.PACS.pacs_backend.service.DepartmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class DepartmentController {
    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }
    @PostMapping("/saveDepartment")
    public ResponseEntity<Department> createDepartment(@RequestBody DepartmentDto request) {
        Department department = departmentService.createDepartment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(department);
    }

    // GET ALL
    @GetMapping("/getAllDepartments")
    public ResponseEntity<List<Department>> getAllDepartments() {
        return ResponseEntity.ok(departmentService.getAllDepartments());
    }

    // GET BY ID
    @GetMapping("/getDepartmentById/{departmentId}")
    public ResponseEntity<Department> getDepartmentById(@PathVariable Long departmentId) {
        return ResponseEntity.ok(departmentService.getDepartmentById(departmentId));
    }

    // UPDATE
    @PutMapping("/updateDepartment/{departmentId}")
    public ResponseEntity<Department> updateDepartment(@PathVariable Long departmentId, @RequestBody DepartmentDto request) {
        return ResponseEntity.ok(departmentService.updateDepartment(departmentId, request));
    }

    // Deactivate
    @DeleteMapping("/deactivateDepartment/{departmentId}")
    public ResponseEntity<Void> deactivateDepartment(@PathVariable Long departmentId) {departmentService.deactivateDepartment(departmentId);
        return ResponseEntity.noContent().build();
    }

    //DELETE
    @DeleteMapping("/deleteDepartment/{id}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable Long id) {

        departmentService.deleteDepartment(id);

        return ResponseEntity.noContent().build();
    }
}
