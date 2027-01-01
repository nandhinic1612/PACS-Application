package com.PACS.pacs_backend.controller;

import com.PACS.pacs_backend.dto.GroupDto;
import com.PACS.pacs_backend.entity.Group;
import com.PACS.pacs_backend.service.GroupService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class GroupController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    // CREATE GROUP
    @PostMapping("/saveGroup")
    public ResponseEntity<Group> createGroup(
            @RequestBody GroupDto request) {

        Group group = groupService.createGroup(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(group);
    }

    // GET ALL GROUPS
    @GetMapping("/getAllGroups")
    public ResponseEntity<List<Group>> getAllGroups() {

        return ResponseEntity.ok(
                groupService.getAllGroups()
        );
    }

    // GET GROUP BY ID
    @GetMapping("/getGroupById/{groupId}")
    public ResponseEntity<Group> getGroupById(
            @PathVariable Long groupId) {

        return ResponseEntity.ok(
                groupService.getGroupById(groupId)
        );
    }

    // UPDATE GROUP
    @PutMapping("/updateGroup/{groupId}")
    public ResponseEntity<Group> updateGroup(
            @PathVariable Long groupId,
            @RequestBody GroupDto request) {

        return ResponseEntity.ok(
                groupService.updateGroup(groupId, request)
        );
    }

    // DEACTIVATE GROUP
    @DeleteMapping("/deactivateGroup/{groupId}")
    public ResponseEntity<Void> deactivateGroup(
            @PathVariable Long groupId) {

        groupService.deactivateGroup(groupId);

        return ResponseEntity.noContent().build();
    }

    // DELETE GROUP
    @DeleteMapping("/deleteGroup/{groupId}")
    public ResponseEntity<Void> deleteGroup(
            @PathVariable Long groupId) {

        groupService.deleteGroup(groupId);

        return ResponseEntity.noContent().build();
    }
}