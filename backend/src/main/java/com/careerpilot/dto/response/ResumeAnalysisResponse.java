package com.careerpilot.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class ResumeAnalysisResponse {
    private Integer atsScore;
    private Integer qualityScore;
    private Integer industryReadinessScore;
    private List<String> extractedSkills;
    private List<String> missingSkills;
    
    // We can map raw JSON strings to objects if needed, but for simplicity, we return the raw response string or parsed map
    // Returning the raw Ai response from Gemini for the frontend to parse
    private String rawAiResponse;
}
