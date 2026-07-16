package com.careerpilot.service;

import com.careerpilot.dto.response.JobMatchResponse;
import com.careerpilot.entity.JobMatch;
import com.careerpilot.entity.Resume;
import com.careerpilot.entity.User;
import com.careerpilot.exception.ResourceNotFoundException;
import com.careerpilot.repository.JobMatchRepository;
import com.careerpilot.repository.ResumeRepository;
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
public class JobMatcherService {

    private final ResumeRepository resumeRepository;
    private final JobMatchRepository jobMatchRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public JobMatchResponse analyzeMatch(String resumeUuid, String jobDescription, String jobTitle, User user) {
        Resume resume = resumeRepository.findByUuidAndUserId(resumeUuid, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (resume.getExtractedText() == null || resume.getExtractedText().isBlank()) {
            throw new IllegalArgumentException("Resume text could not be extracted or is empty");
        }

        String aiResponse = aiService.matchJob(resume.getExtractedText(), jobDescription);

        try {
            JsonNode root = objectMapper.readTree(aiResponse);

            JobMatch match = JobMatch.builder()
                    .resume(resume)
                    .jobTitle(jobTitle != null && !jobTitle.isBlank() ? jobTitle : root.path("jobTitle").asText("Position"))
                    .jobDescription(jobDescription)
                    .matchPercentage(root.path("matchPercentage").asInt(0))
                    .missingKeywords(root.path("missingKeywords").toString())
                    .missingSkills(root.path("missingSkills").toString())
                    .recruiterInsights(root.path("recruiterInsights").toString())
                    .suggestedImprovements(root.path("suggestedImprovements").toString())
                    .build();

            match = jobMatchRepository.save(match);

            return mapToResponse(match, root);
        } catch (Exception e) {
            log.error("Failed to parse Job Match AI response", e);
            throw new RuntimeException("Failed to analyze job match", e);
        }
    }

    public Page<JobMatchResponse> getHistory(User user, Pageable pageable) {
        Page<JobMatch> matches = jobMatchRepository.findByResumeUserId(user.getId(), pageable);
        return matches.map(match -> {
            try {
                JsonNode root = objectMapper.readTree(match.getRecruiterInsights()); // check structure
                return mapToResponse(match, null);
            } catch (Exception e) {
                return mapToResponse(match, null);
            }
        });
    }

    private JobMatchResponse mapToResponse(JobMatch match, JsonNode root) {
        Object insights = null;
        Object suggestedImprovements = null;
        Object missingKeywords = null;
        Object missingSkills = null;
        String hiringLikelihood = "MEDIUM";
        String hiringRationale = "";

        try {
            insights = objectMapper.readValue(match.getRecruiterInsights(), Object.class);
            suggestedImprovements = objectMapper.readValue(match.getSuggestedImprovements(), Object.class);
            missingKeywords = objectMapper.readValue(match.getMissingKeywords(), Object.class);
            missingSkills = objectMapper.readValue(match.getMissingSkills(), Object.class);

            if (root != null) {
                hiringLikelihood = root.path("hiringLikelihood").asText("MEDIUM");
                hiringRationale = root.path("hiringRationale").asText("");
            }
        } catch (Exception ignored) {}

        return JobMatchResponse.builder()
                .uuid(match.getUuid())
                .jobTitle(match.getJobTitle())
                .matchPercentage(match.getMatchPercentage())
                .missingKeywords(missingKeywords)
                .missingSkills(missingSkills)
                .recruiterInsights(insights)
                .suggestedImprovements(suggestedImprovements)
                .hiringLikelihood(hiringLikelihood)
                .hiringRationale(hiringRationale)
                .createdAt(match.getCreatedAt())
                .build();
    }
}
