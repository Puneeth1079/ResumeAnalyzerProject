package com.careerpilot.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapRequest {

    @NotBlank(message = "Target role is required")
    private String targetRole;

    @NotEmpty(message = "Missing skills list cannot be empty")
    private List<String> missingSkills;

    @Builder.Default
    private Integer durationDays = 30; // 30, 60, or 90
}
