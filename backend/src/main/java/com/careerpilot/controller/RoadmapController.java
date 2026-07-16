package com.careerpilot.controller;

import com.careerpilot.dto.request.RoadmapRequest;
import com.careerpilot.dto.response.RoadmapResponse;
import com.careerpilot.entity.User;
import com.careerpilot.service.RoadmapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/roadmap")
@RequiredArgsConstructor
public class RoadmapController {

    private final RoadmapService roadmapService;

    @PostMapping("/generate")
    public ResponseEntity<RoadmapResponse> generateRoadmap(
            @Valid @RequestBody RoadmapRequest request,
            @AuthenticationPrincipal User user) {
        RoadmapResponse response = roadmapService.generateRoadmap(request, user);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-roadmaps")
    public ResponseEntity<Page<RoadmapResponse>> getMyRoadmaps(
            @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal User user) {
        Page<RoadmapResponse> roadmaps = roadmapService.getMyRoadmaps(user, pageable);
        return ResponseEntity.ok(roadmaps);
    }
}
