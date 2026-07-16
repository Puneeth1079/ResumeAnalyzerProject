package com.careerpilot.controller;

import com.careerpilot.dto.request.SkillGapRequest;
import com.careerpilot.dto.response.SkillGapResponse;
import com.careerpilot.entity.User;
import com.careerpilot.service.SkillGapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/skill-gap")
@RequiredArgsConstructor
public class SkillGapController {

    private final SkillGapService skillGapService;

    @PostMapping("/analyze")
    public ResponseEntity<SkillGapResponse> analyze(
            @Valid @RequestBody SkillGapRequest request,
            @AuthenticationPrincipal User user) {
        SkillGapResponse response = skillGapService.analyze(request, user);
        return ResponseEntity.ok(response);
    }
}
