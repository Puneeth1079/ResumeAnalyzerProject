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
public class RoadmapResponse {
    private String uuid;
    private String targetRole;
    private String durationDays;
    private Object roadmapData; // parsed JSON representing structure
    private LocalDateTime createdAt;
}
