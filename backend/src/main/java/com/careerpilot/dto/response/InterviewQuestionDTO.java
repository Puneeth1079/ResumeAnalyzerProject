package com.careerpilot.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewQuestionDTO {
    private String questionText;
    private String questionType; // TECHNICAL, HR, SCENARIO, SYSTEM_DESIGN
    private String difficulty;   // EASY, MEDIUM, HARD
    private String expectedAnswer;
    private String idealStructure;
    private List<String> commonMistakes;
    private List<String> followUpQuestions;
    private String evaluationCriteria;
    private String timeToAnswer;
}
