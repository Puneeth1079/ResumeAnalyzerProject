package com.careerpilot.controller;

import com.careerpilot.dto.request.MockAnswerRequest;
import com.careerpilot.dto.response.MockInterviewSessionDTO;
import com.careerpilot.entity.User;
import com.careerpilot.service.MockInterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/mock-interview")
@RequiredArgsConstructor
public class MockInterviewController {

    private final MockInterviewService mockInterviewService;

    @PostMapping("/start")
    public ResponseEntity<Map<String, Object>> startSession(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal User user) {
        String role = request.getOrDefault("role", "Software Engineer");
        String experienceLevel = request.getOrDefault("experienceLevel", "MID");
        Map<String, Object> session = mockInterviewService.startSession(role, experienceLevel, user);
        return ResponseEntity.ok(session);
    }

    @PostMapping("/{sessionId}/answer")
    public ResponseEntity<Map<String, Object>> submitAnswer(
            @PathVariable String sessionId,
            @Valid @RequestBody MockAnswerRequest request,
            @AuthenticationPrincipal User user) {
        Map<String, Object> evaluation = mockInterviewService.submitAnswer(sessionId, request, user);
        return ResponseEntity.ok(evaluation);
    }

    @GetMapping("/{sessionId}/scorecard")
    public ResponseEntity<MockInterviewSessionDTO> getScorecard(
            @PathVariable String sessionId,
            @AuthenticationPrincipal User user) {
        MockInterviewSessionDTO scorecard = mockInterviewService.getScorecard(sessionId, user);
        return ResponseEntity.ok(scorecard);
    }

    @GetMapping("/sessions")
    public ResponseEntity<Page<MockInterviewSessionDTO>> getSessions(
            @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal User user) {
        Page<MockInterviewSessionDTO> sessions = mockInterviewService.getSessions(user, pageable);
        return ResponseEntity.ok(sessions);
    }
}
