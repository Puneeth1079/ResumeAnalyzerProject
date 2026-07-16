package com.careerpilot.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MockInterviewSessionDTO {
    private String uuid;
    private String role;
    private String status; // IN_PROGRESS, COMPLETED, ABANDONED
    private Integer communicationScore;
    private Integer technicalAccuracyScore;
    private Integer confidenceScore;
    private Integer completenessScore;
    private Integer overallScore;
    private String finalFeedback;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private List<MockAnswerDTO> answers;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MockAnswerDTO {
        private String questionText;
        private String questionType;
        private String userAnswer;
        private Object aiEvaluation; // parsed JSON
        private Integer score;
        private LocalDateTime answeredAt;
    }
}
