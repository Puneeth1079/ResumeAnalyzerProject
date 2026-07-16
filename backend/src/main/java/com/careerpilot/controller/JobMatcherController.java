package com.careerpilot.controller;

import com.careerpilot.dto.response.JobMatchResponse;
import com.careerpilot.entity.Resume;
import com.careerpilot.entity.User;
import com.careerpilot.service.FileStorageService;
import com.careerpilot.service.JobMatcherService;
import com.careerpilot.service.ResumeAnalysisService;
import com.careerpilot.util.PdfExtractor;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileInputStream;
import java.io.InputStream;

@RestController
@RequestMapping("/api/v1/matcher")
@RequiredArgsConstructor
public class JobMatcherController {

    private final JobMatcherService jobMatcherService;
    private final ResumeAnalysisService resumeAnalysisService;
    private final FileStorageService fileStorageService;
    private final PdfExtractor pdfExtractor;

    @PostMapping("/analyze")
    public ResponseEntity<JobMatchResponse> analyzeMatch(
            @RequestParam("resumeFile") MultipartFile file,
            @RequestParam("jobDescription") String jobDescription,
            @RequestParam(value = "jobTitle", required = false) String jobTitle,
            @AuthenticationPrincipal User user) {

        // First upload & save resume so that it is associated with user history
        Resume resume = resumeAnalysisService.uploadAndProcess(file, user, jobTitle);

        // Run the comparison
        JobMatchResponse response = jobMatcherService.analyzeMatch(
                resume.getUuid(),
                jobDescription,
                jobTitle,
                user
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<Page<JobMatchResponse>> getHistory(
            @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal User user) {
        Page<JobMatchResponse> history = jobMatcherService.getHistory(user, pageable);
        return ResponseEntity.ok(history);
    }
}
