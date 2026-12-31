package com.PACS.pacs_backend.controller;

import com.PACS.pacs_backend.dto.RoomDto;
import com.PACS.pacs_backend.entity.Room;
import com.PACS.pacs_backend.service.RoomService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class RoomController {

    private RoomService roomService;
    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @PostMapping("/saveRoom")
    public ResponseEntity<Room> createRoom(@RequestBody RoomDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roomService.createRoom(request));
    }

    @GetMapping("/getAllRooms")
    public ResponseEntity<List<Room>> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @GetMapping("/getRoomById/{id}")
    public ResponseEntity<Room> getRoomById(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getRoomById(id));
    }

    @PutMapping("/updateRoom/{id}")
    public ResponseEntity<Room> updateRoom(@PathVariable Long id, @RequestBody RoomDto request) {
        return ResponseEntity.ok(roomService.updateRoom(id, request));
    }

    @DeleteMapping("/deactivateRoom/{id}")
    public ResponseEntity<Void> deactivateRoom(@PathVariable Long id) {
        roomService.deactivateRoom(id);
        return ResponseEntity.noContent().build();
    }
}
