package com.careerpilot.repository;

import com.careerpilot.entity.JobMatch;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface JobMatchRepository extends JpaRepository<JobMatch, Long> {
    Optional<JobMatch> findByUuid(String uuid);
    Page<JobMatch> findByResumeUserId(Long userId, Pageable pageable);
}
