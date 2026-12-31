package com.PACS.pacs_backend.dto;

import lombok.Data;

@Data
public class DepartmentDto {
    private String departmentCode;
    private String departmentName;
    private String description;
    private Boolean active;
    private String createdBy;
    private String updatedBy;
}