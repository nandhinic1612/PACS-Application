package com.PACS.pacs_backend.repository;

import com.PACS.pacs_backend.entity.Group;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GroupRepository
        extends JpaRepository<Group, Long> {

    boolean existsByGroupNameIgnoreCase(String groupName);

    boolean existsByGroupNameIgnoreCaseAndGroupIdNot(
            String groupName,
            Long groupId
    );

    @Override
    @EntityGraph(attributePaths = {"department", "rooms"})
    List<Group> findAll();

    @Override
    @EntityGraph(attributePaths = {"department", "rooms"})
    Optional<Group> findById(Long groupId);
}