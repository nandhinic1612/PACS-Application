package com.PACS.pacs_backend.repository;

import com.PACS.pacs_backend.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {

    boolean existsByDepartmentCode(String departmentCode);

    boolean existsByDepartmentCodeAndDepartmentIdNot(String departmentCode, Long departmentId);
}
