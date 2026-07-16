package com.careerpilot.repository;

import com.careerpilot.entity.MockAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MockAnswerRepository extends JpaRepository<MockAnswer, Long> {
    List<MockAnswer> findBySessionId(Long sessionId);
}
