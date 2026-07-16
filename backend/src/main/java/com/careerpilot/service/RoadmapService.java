package com.careerpilot.service;

import com.careerpilot.dto.request.RoadmapRequest;
import com.careerpilot.dto.response.RoadmapResponse;
import com.careerpilot.entity.Roadmap;
import com.careerpilot.entity.User;
import com.careerpilot.exception.ResourceNotFoundException;
import com.careerpilot.repository.RoadmapRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public RoadmapResponse generateRoadmap(RoadmapRequest request, User user) {
        String aiResponse = aiService.generateRoadmap(
                request.getTargetRole(),
                request.getMissingSkills(),
                request.getDurationDays()
        );

        try {
            JsonNode root = objectMapper.readTree(aiResponse);

            Roadmap roadmap = Roadmap.builder()
                    .user(user)
                    .targetRole(request.getTargetRole())
                    .durationDays(request.getDurationDays().toString())
                    .roadmapData(aiResponse)
                    .build();

            roadmap = roadmapRepository.save(roadmap);

            return mapToResponse(roadmap, root);
        } catch (Exception e) {
            log.error("Failed to generate learning roadmap", e);
            throw new RuntimeException("Failed to generate learning roadmap", e);
        }
    }

    public Page<RoadmapResponse> getMyRoadmaps(User user, Pageable pageable) {
        Page<Roadmap> roadmaps = roadmapRepository.findByUserId(user.getId(), pageable);
        return roadmaps.map(roadmap -> {
            try {
                JsonNode root = objectMapper.readTree(roadmap.getRoadmapData());
                return mapToResponse(roadmap, root);
            } catch (Exception e) {
                return mapToResponse(roadmap, null);
            }
        });
    }

    private RoadmapResponse mapToResponse(Roadmap roadmap, JsonNode root) {
        Object data = null;
        try {
            data = objectMapper.readValue(roadmap.getRoadmapData(), Object.class);
        } catch (Exception ignored) {}

        return RoadmapResponse.builder()
                .uuid(roadmap.getUuid())
                .targetRole(roadmap.getTargetRole())
                .durationDays(roadmap.getDurationDays())
                .roadmapData(data)
                .createdAt(roadmap.getCreatedAt())
                .build();
    }
}
