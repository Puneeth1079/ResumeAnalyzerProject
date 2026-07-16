package com.careerpilot.service;

import com.careerpilot.entity.Resume;
import com.careerpilot.entity.ResumeAnalysis;
import com.careerpilot.entity.User;
import com.careerpilot.repository.ResumeAnalysisRepository;
import com.careerpilot.repository.ResumeRepository;
import com.careerpilot.util.PdfExtractor;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileInputStream;
import java.io.InputStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeAnalysisService {

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final FileStorageService fileStorageService;
    private final PdfExtractor pdfExtractor;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public Resume uploadAndProcess(MultipartFile file, User user, String targetRole) {
        String storedPath = fileStorageService.storeFile(file);

        Resume resume = Resume.builder()
                .user(user)
                .originalFilename(file.getOriginalFilename())
                .storedPath(storedPath)
                .fileSizeBytes(file.getSize())
                .status(Resume.Status.PROCESSING)
                .build();

        resume = resumeRepository.save(resume);

        try {
            // Extract text
            InputStream is = new FileInputStream(storedPath);
            String text = pdfExtractor.extractText(is);
            resume.setExtractedText(text);

            // Call AI
            String aiResponse = aiService.analyzeResume(text, targetRole);

            // Parse response
            JsonNode root = objectMapper.readTree(aiResponse);
            
            ResumeAnalysis analysis = ResumeAnalysis.builder()
                    .resume(resume)
                    .atsScore(root.path("atsScore").asInt(0))
                    .qualityScore(root.path("qualityScore").asInt(0))
                    .industryReadinessScore(root.path("industryReadinessScore").asInt(0))
                    .extractedSkills(root.path("extractedSkills").toString())
                    .missingSkills(root.path("missingSkills").toString())
                    .grammarSuggestions(root.path("grammarSuggestions").toString())
                    .formattingSuggestions(root.path("formattingSuggestions").toString())
                    .improvementRecommendations(root.path("improvementRecommendations").toString())
                    .experienceSummary(root.path("experience").path("summary").asText(""))
                    .educationSummary(root.path("education").path("summary").asText(""))
                    .rawAiResponse(aiResponse)
                    .build();

            resumeAnalysisRepository.save(analysis);
            resume.setStatus(Resume.Status.COMPLETED);
        } catch (Exception e) {
            log.error("Failed to process resume {}", resume.getId(), e);
            resume.setStatus(Resume.Status.FAILED);
        }

        return resumeRepository.save(resume);
    }
}
