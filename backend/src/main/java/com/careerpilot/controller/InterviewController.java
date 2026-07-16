package com.careerpilot.controller;

import com.careerpilot.dto.request.InterviewSetupRequest;
import com.careerpilot.dto.response.InterviewSessionDTO;
import com.careerpilot.entity.User;
import com.careerpilot.service.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/interview")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/generate")
    public ResponseEntity<InterviewSessionDTO> generateInterview(
            @Valid @RequestBody InterviewSetupRequest request,
            @AuthenticationPrincipal User user) {
        InterviewSessionDTO session = interviewService.generateSession(request, user);
        return ResponseEntity.ok(session);
    }

    @GetMapping("/sessions")
    public ResponseEntity<Page<InterviewSessionDTO>> getSessions(
            @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal User user) {
        Page<InterviewSessionDTO> sessions = interviewService.getSessions(user, pageable);
        return ResponseEntity.ok(sessions);
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<InterviewSessionDTO> getSession(
            @PathVariable String sessionId,
            @AuthenticationPrincipal User user) {
        InterviewSessionDTO session = interviewService.getSession(sessionId, user);
        return ResponseEntity.ok(session);
    }
}
