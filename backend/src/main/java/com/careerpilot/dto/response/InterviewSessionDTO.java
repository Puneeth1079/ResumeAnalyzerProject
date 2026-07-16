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
public class InterviewSessionDTO {
    private String uuid;
    private String role;
    private String experienceLevel;
    private String companyType;
    private Integer questionCount;
    private LocalDateTime createdAt;
    private List<InterviewQuestionDTO> questions;
}
