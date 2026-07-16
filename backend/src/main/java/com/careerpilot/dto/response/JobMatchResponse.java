package com.careerpilot.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobMatchResponse {
    private String uuid;
    private String jobTitle;
    private Integer matchPercentage;
    private Object missingKeywords;      // JSON structure (list of strings)
    private Object missingSkills;        // JSON structure (list of strings)
    private Object recruiterInsights;    // JSON structure
    private Object suggestedImprovements; // JSON structure
    private String hiringLikelihood;
    private String hiringRationale;
    private LocalDateTime createdAt;
}
