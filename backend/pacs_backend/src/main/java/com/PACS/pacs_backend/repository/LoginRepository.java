
package com.PACS.pacs_backend.repository;

import com.PACS.pacs_backend.entity.LoginEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LoginRepository
        extends JpaRepository<LoginEntity, Long> {

    Optional<LoginEntity> findByUsername(String username);
}
