package com.careerpilot.controller;

import com.careerpilot.dto.response.ResumeAnalysisResponse;
import com.careerpilot.dto.response.ResumeDTO;
import com.careerpilot.entity.Resume;
import com.careerpilot.entity.ResumeAnalysis;
import com.careerpilot.entity.User;
import com.careerpilot.exception.ResourceNotFoundException;
import com.careerpilot.mapper.ResumeMapper;
import com.careerpilot.repository.ResumeAnalysisRepository;
import com.careerpilot.repository.ResumeRepository;
import com.careerpilot.service.ResumeAnalysisService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/resume")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeAnalysisService resumeAnalysisService;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final ResumeMapper resumeMapper;
    private final ObjectMapper objectMapper;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "targetRole", required = false) String targetRole,
            @AuthenticationPrincipal User user) {
        
        Resume resume = resumeAnalysisService.uploadAndProcess(file, user, targetRole);
        return ResponseEntity.ok(Map.of(
                "resumeId", resume.getUuid(),
                "status", resume.getStatus().name()
        ));
    }

    @GetMapping("/{resumeId}/status")
    public ResponseEntity<Map<String, Object>> getStatus(
            @PathVariable String resumeId,
            @AuthenticationPrincipal User user) {
        Resume resume = resumeRepository.findByUuidAndUserId(resumeId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        return ResponseEntity.ok(Map.of(
                "resumeId", resume.getUuid(),
                "status", resume.getStatus().name(),
                "originalFilename", resume.getOriginalFilename()
        ));
    }

    @GetMapping("/{resumeId}/analysis")
    public ResponseEntity<ResumeAnalysisResponse> getAnalysis(
            @PathVariable String resumeId,
            @AuthenticationPrincipal User user) {
        Resume resume = resumeRepository.findByUuidAndUserId(resumeId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        ResumeAnalysis analysis = resumeAnalysisRepository.findByResumeId(resume.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Analysis not found for resume"));

        List<String> extractedSkills = Collections.emptyList();
        List<String> missingSkills = Collections.emptyList();
        try {
            if (analysis.getExtractedSkills() != null) {
                extractedSkills = objectMapper.readValue(analysis.getExtractedSkills(), new TypeReference<List<String>>() {});
            }
            if (analysis.getMissingSkills() != null) {
                missingSkills = objectMapper.readValue(analysis.getMissingSkills(), new TypeReference<List<String>>() {});
            }
        } catch (Exception ignored) {}

        ResumeAnalysisResponse response = new ResumeAnalysisResponse();
        response.setAtsScore(analysis.getAtsScore());
        response.setQualityScore(analysis.getQualityScore());
        response.setIndustryReadinessScore(analysis.getIndustryReadinessScore());
        response.setExtractedSkills(extractedSkills);
        response.setMissingSkills(missingSkills);
        response.setRawAiResponse(analysis.getRawAiResponse());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<Page<ResumeDTO>> getHistory(
            @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal User user) {
        Page<Resume> resumes = resumeRepository.findByUserId(user.getId(), pageable);
        Page<ResumeDTO> dtoPage = resumes.map(resumeMapper::toDto);
        return ResponseEntity.ok(dtoPage);
    }

    @DeleteMapping("/{resumeId}")
    public ResponseEntity<Map<String, String>> deleteResume(
            @PathVariable String resumeId,
            @AuthenticationPrincipal User user) {
        Resume resume = resumeRepository.findByUuidAndUserId(resumeId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        resumeRepository.delete(resume);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully"));
    }
}
