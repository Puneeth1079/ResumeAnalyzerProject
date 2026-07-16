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
public class SkillGapResponse {
    private String uuid;
    private Object currentSkills;
    private String targetRole;
    private Object missingSkills;
    private Object prioritySkills;
    private Object recommendedTechnologies;
    private LocalDateTime createdAt;
}
