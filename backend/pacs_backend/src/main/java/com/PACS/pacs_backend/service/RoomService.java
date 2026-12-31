package com.PACS.pacs_backend.service;

import com.PACS.pacs_backend.dto.RoomDto;
import com.PACS.pacs_backend.entity.Department;
import com.PACS.pacs_backend.entity.Room;
import com.PACS.pacs_backend.repository.DepartmentRepository;
import com.PACS.pacs_backend.repository.RoomRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Timestamp;
import java.util.List;
import java.util.Locale;

@Service
public class RoomService {
    private RoomRepository roomRepository;
    private DepartmentRepository departmentRepository;
    public RoomService(
            RoomRepository roomRepository,
            DepartmentRepository departmentRepository) {

        this.roomRepository = roomRepository;
        this.departmentRepository = departmentRepository;
    }

    // CREATE ROOM
    public Room createRoom(RoomDto request) {
        return saveRoom(new Room(), request);
    }

    // GET ALL ROOMS
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    // GET ROOM BY ID
    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Room not found"));
    }

    // UPDATE ROOM
    public Room updateRoom(Long id, RoomDto request) {
        Room room = getRoomById(id);
        return saveRoom(room, request);
    }

    // COMMON SAVE AND UPDATE LOGIC
    private Room saveRoom(Room room, RoomDto request) {
        if (request.getDepartmentId() == null ||
                request.getRoomCode() == null ||
                request.getRoomCode().isBlank() ||
                request.getRoomName() == null ||
                request.getRoomName().isBlank() ||
                request.getActive() == null) {

            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please fill all mandatory fields");
        }

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));

        if (!department.isActive() &&
                (room.getRoomId() == null || request.getActive())) {

            throw new ResponseStatusException(HttpStatus.CONFLICT, "Selected department is inactive");
        }

        String roomCode = request.getRoomCode()
                .trim()
                .toUpperCase(Locale.ROOT);

        boolean roomExists;

        if (room.getRoomId() == null) {

            roomExists = roomRepository
                    .existsByDepartment_DepartmentIdAndRoomCode(request.getDepartmentId(), roomCode);
        } else {
            roomExists = roomRepository
                    .existsByDepartment_DepartmentIdAndRoomCodeAndRoomIdNot(
                            request.getDepartmentId(),
                            roomCode,
                            room.getRoomId());
        }
        if (roomExists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Room code already exists in this department");
        }
        room.setDepartment(department);
        room.setRoomCode(roomCode);
        room.setRoomName(request.getRoomName().trim());
        room.setDescription(request.getDescription());
        room.setActive(request.getActive());

        Timestamp now = new Timestamp(System.currentTimeMillis());

        if (room.getRoomId() == null) {
            room.setCreatedAt(now);
            room.setCreatedBy(request.getCreatedBy());
        }
        room.setUpdatedAt(now);
        room.setUpdatedBy(request.getUpdatedBy());
        return roomRepository.save(room);
    }

    // DEACTIVATE ROOM
    public void deactivateRoom(Long id) {
        Room room = getRoomById(id);
        room.setActive(false);
        room.setUpdatedAt(new Timestamp(System.currentTimeMillis()));
        roomRepository.save(room);
    }
}
