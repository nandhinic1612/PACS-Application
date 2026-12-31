package com.PACS.pacs_backend.repository;

import com.PACS.pacs_backend.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    boolean existsByDepartment_DepartmentIdAndRoomCode(Long departmentId, String roomCode);

    boolean existsByDepartment_DepartmentIdAndRoomCodeAndRoomIdNot(Long departmentId, String roomCode, Long roomId);
}
