package com.careerpilot.service;

import com.careerpilot.dto.request.SkillGapRequest;
import com.careerpilot.dto.response.SkillGapResponse;
import com.careerpilot.entity.SkillGapAnalysis;
import com.careerpilot.entity.User;
import com.careerpilot.repository.SkillGapAnalysisRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SkillGapService {

    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public SkillGapResponse analyze(SkillGapRequest request, User user) {
        String aiResponse = aiService.analyzeSkillGap(request.getCurrentSkills(), request.getTargetRole());

        try {
            JsonNode root = objectMapper.readTree(aiResponse);

            SkillGapAnalysis analysis = SkillGapAnalysis.builder()
                    .user(user)
                    .currentSkills(objectMapper.writeValueAsString(request.getCurrentSkills()))
                    .targetRole(request.getTargetRole())
                    .missingSkills(root.path("missingSkills").toString())
                    .prioritySkills(root.path("prioritizedLearningPath").toString()) // Map prioritized learning path here
                    .recommendedTechnologies(root.path("recommendedTechnologies").toString())
                    .build();

            analysis = skillGapAnalysisRepository.save(analysis);

            return mapToResponse(analysis);
        } catch (Exception e) {
            log.error("Failed to perform skill gap analysis", e);
            throw new RuntimeException("Failed to analyze skill gap", e);
        }
    }

    private SkillGapResponse mapToResponse(SkillGapAnalysis analysis) {
        Object currentSkills = null;
        Object missingSkills = null;
        Object prioritySkills = null;
        Object recommendedTechnologies = null;

        try {
            currentSkills = objectMapper.readValue(analysis.getCurrentSkills(), Object.class);
            missingSkills = objectMapper.readValue(analysis.getMissingSkills(), Object.class);
            prioritySkills = objectMapper.readValue(analysis.getPrioritySkills(), Object.class);
            recommendedTechnologies = objectMapper.readValue(analysis.getRecommendedTechnologies(), Object.class);
        } catch (Exception ignored) {}

        return SkillGapResponse.builder()
                .uuid(analysis.getUuid())
                .currentSkills(currentSkills)
                .targetRole(analysis.getTargetRole())
                .missingSkills(missingSkills)
                .prioritySkills(prioritySkills)
                .recommendedTechnologies(recommendedTechnologies)
                .createdAt(analysis.getCreatedAt())
                .build();
    }
}
