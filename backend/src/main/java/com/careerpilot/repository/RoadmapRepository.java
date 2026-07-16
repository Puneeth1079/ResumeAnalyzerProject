package com.careerpilot.repository;

import com.careerpilot.entity.Roadmap;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoadmapRepository extends JpaRepository<Roadmap, Long> {
    Optional<Roadmap> findByUuid(String uuid);
    Page<Roadmap> findByUserId(Long userId, Pageable pageable);
}
