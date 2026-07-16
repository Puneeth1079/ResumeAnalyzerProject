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
public class MockEvaluationDTO {
    private Integer score; // 0-10
    private Integer communication; // 0-10
    private Integer technicalAccuracy; // 0-10
    private Integer completeness; // 0-10
    private List<String> strengths;
    private List<String> improvements;
    private String betterAnswer;
    private List<String> keyMissingPoints;
    private String encouragement;
}
