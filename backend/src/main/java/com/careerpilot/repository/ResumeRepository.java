package com.careerpilot.repository;

import com.careerpilot.entity.Resume;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {
    Page<Resume> findByUserId(Long userId, Pageable pageable);
    Optional<Resume> findByIdAndUserId(Long id, Long userId);
    Optional<Resume> findByUuid(String uuid);
    Optional<Resume> findByUuidAndUserId(String uuid, Long userId);
}
