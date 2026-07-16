package com.careerpilot.repository;

import com.careerpilot.entity.MockInterviewSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MockInterviewSessionRepository extends JpaRepository<MockInterviewSession, Long> {
    Optional<MockInterviewSession> findByUuid(String uuid);
    Page<MockInterviewSession> findByUserId(Long userId, Pageable pageable);
}
