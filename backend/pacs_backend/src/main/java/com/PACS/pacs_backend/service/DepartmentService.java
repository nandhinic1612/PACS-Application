package com.PACS.pacs_backend.service;

import com.PACS.pacs_backend.dto.DepartmentDto;
import com.PACS.pacs_backend.entity.Department;
import com.PACS.pacs_backend.repository.DepartmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Timestamp;
import java.util.List;
import java.util.Locale;

@Service
public class DepartmentService {
    private final DepartmentRepository departmentRepository;
    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public Department createDepartment(DepartmentDto request) {

        String departmentCode = request.getDepartmentCode()
                .trim().toUpperCase(Locale.ROOT);

        if (departmentRepository.existsByDepartmentCode(departmentCode)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Department code already exists"
            );
        }

        if (request.getActive() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Department status is required"
            );
        }

        Department department = new Department();

        department.setDepartmentCode(departmentCode);
        department.setDepartmentName(request.getDepartmentName());
        department.setDescription(request.getDescription());
        department.setActive(request.getActive());

        Timestamp now = new Timestamp(System.currentTimeMillis());

        department.setCreatedAt(now);
        department.setCreatedBy(request.getCreatedBy());

        department.setUpdatedAt(now);
        department.setUpdatedBy(request.getUpdatedBy());

        return departmentRepository.save(department);
    }
    // GET ALL DEPARTMENTS
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    // GET DEPARTMENT BY ID
    public Department getDepartmentById(Long departmentId) {

        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));
    }

    // UPDATE DEPARTMENT
    public Department updateDepartment(Long id, DepartmentDto request) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        String departmentCode = request.getDepartmentCode()
                .trim().toUpperCase(Locale.ROOT);

        if (!departmentCode.equals(department.getDepartmentCode())
                && departmentRepository.existsByDepartmentCode(departmentCode)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Department code already exists"
            );
        }

        if (request.getActive() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Department status is required"
            );
        }

        department.setDepartmentCode(departmentCode);
        department.setDepartmentName(request.getDepartmentName());
        department.setDescription(request.getDescription());
        department.setActive(request.getActive());

        department.setUpdatedAt(
                new Timestamp(System.currentTimeMillis())
        );

        department.setUpdatedBy(request.getUpdatedBy());

        return departmentRepository.save(department);
    }
    // DEACTIVATE DEPARTMENT
    public void deactivateDepartment(Long departmentId) {
        Department department = getDepartmentById(departmentId);
        if (department.isActive()) {
            department.setActive(false);
            department.setUpdatedAt(new Timestamp(System.currentTimeMillis()));
            departmentRepository.save(department);
        }
    }

    //Delete
    public void deleteDepartment(Long id) {
        departmentRepository.deleteById(id);
    }
}
