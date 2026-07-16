package com.careerpilot.repository;

import com.careerpilot.entity.SkillGapAnalysis;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SkillGapAnalysisRepository extends JpaRepository<SkillGapAnalysis, Long> {
    Optional<SkillGapAnalysis> findByUuid(String uuid);
    Page<SkillGapAnalysis> findByUserId(Long userId, Pageable pageable);
}
