package com.PACS.pacs_backend.service;

import com.PACS.pacs_backend.dto.GroupDto;
import com.PACS.pacs_backend.entity.Group;
import com.PACS.pacs_backend.entity.Department;
import com.PACS.pacs_backend.entity.Room;
import com.PACS.pacs_backend.repository.GroupRepository;
import com.PACS.pacs_backend.repository.DepartmentRepository;
import com.PACS.pacs_backend.repository.RoomRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Set;
import java.util.LinkedHashSet;
import java.util.Objects;

@Service
@Transactional
@RequiredArgsConstructor
public class GroupService {

    private final GroupRepository groupRepository;
    private final DepartmentRepository departmentRepository;
    private final RoomRepository roomRepository;

    // ==========================================
    // 1. Create Group
    // ==========================================

    public Group createGroup(GroupDto request) {

        validateRequest(request);

        String groupName = request.getGroupName().trim();

        if (groupRepository.existsByGroupNameIgnoreCase(groupName)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Group name already exists."
            );
        }

        Department department =
                getActiveDepartment(request.getDepartmentId());

        Set<Room> rooms =
                getValidRooms(request.getRoomIds(), department);

        Group group = new Group();

        group.setGroupName(groupName);
        group.setDescription(request.getDescription());
        group.setDepartment(department);
        group.setRooms(rooms);
        group.setActive(request.isActive());
        group.setCreatedBy(request.getCreatedBy());
        group.setUpdatedBy(request.getUpdatedBy());

        return groupRepository.save(group);
    }

    // ==========================================
    // 2. Get All Groups
    // ==========================================

    @Transactional(readOnly = true)
    public List<Group> getAllGroups() {

        return groupRepository.findAll();
    }

    // ==========================================
    // 3. Get Group By ID
    // ==========================================

    @Transactional(readOnly = true)
    public Group getGroupById(Long groupId) {

        return groupRepository.findById(groupId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Group not found with ID: " + groupId
                        ));
    }

    // ==========================================
    // 4. Update Group
    // ==========================================

    public Group updateGroup(
            Long groupId,
            GroupDto request) {

        validateRequest(request);

        Group group = getGroupById(groupId);

        String groupName = request.getGroupName().trim();

        if (groupRepository
                .existsByGroupNameIgnoreCaseAndGroupIdNot(
                        groupName, groupId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Group name already exists."
            );
        }

        Department department =
                getActiveDepartment(request.getDepartmentId());

        Set<Room> rooms =
                getValidRooms(request.getRoomIds(), department);

        group.setGroupName(groupName);
        group.setDescription(request.getDescription());
        group.setDepartment(department);

        group.getRooms().clear();
        group.getRooms().addAll(rooms);

        group.setActive(request.isActive());
        group.setUpdatedBy(request.getUpdatedBy());

        return groupRepository.save(group);
    }

    // ==========================================
    // 5. Deactivate Group
    // ==========================================

    public void deactivateGroup(Long groupId) {

        Group group = getGroupById(groupId);

        group.setActive(false);

        groupRepository.save(group);
    }

    // ==========================================
    // 6. Delete Group
    // ==========================================

    public void deleteGroup(Long groupId) {

        Group group = getGroupById(groupId);

        groupRepository.delete(group);
    }

    // ==========================================
    // 7. Validate Group Request
    // ==========================================

    private void validateRequest(GroupDto request) {

        if (request == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Group request is required."
            );
        }

        if (request.getGroupName() == null ||
                request.getGroupName().trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Group name is required."
            );
        }

        if (request.getGroupName().trim().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Group name cannot exceed 255 characters."
            );
        }

        if (request.getDescription() != null &&
                request.getDescription().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Description cannot exceed 255 characters."
            );
        }

        if (request.getDepartmentId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Department is required."
            );
        }

        if (request.getRoomIds() == null ||
                request.getRoomIds().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select at least one room."
            );
        }

        if (request.getRoomIds().stream()
                .anyMatch(Objects::isNull)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid room ID."
            );
        }
    }

    // ==========================================
    // 8. Validate Department
    // ==========================================

    private Department getActiveDepartment(Long departmentId) {

        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Department not found."
                        ));

        if (!department.isActive()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected department is inactive."
            );
        }

        return department;
    }

    // ==========================================
    // 9. Validate Selected Rooms
    // ==========================================

    private Set<Room> getValidRooms(
            List<Long> roomIds,
            Department department) {

        Set<Long> uniqueRoomIds =
                new LinkedHashSet<>(roomIds);

        List<Room> rooms =
                roomRepository.findAllById(uniqueRoomIds);

        if (rooms.size() != uniqueRoomIds.size()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "One or more selected rooms do not exist."
            );
        }

        for (Room room : rooms) {

            if (!room.isActive()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Selected room is inactive: "
                                + room.getRoomId()
                );
            }

            if (room.getDepartment() == null ||
                    !Objects.equals(
                            room.getDepartment().getDepartmentId(),
                            department.getDepartmentId())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Selected room does not belong to "
                                + "the selected department."
                );
            }
        }

        return new LinkedHashSet<>(rooms);
    }
}