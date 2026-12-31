package com.PACS.pacs_backend.dto;

import lombok.Data;

@Data
public class RoomDto {
    private Long departmentId;
    private String roomCode;
    private String roomName;
    private String description;
    private Boolean active;
    private String createdBy;
    private String updatedBy;
}
