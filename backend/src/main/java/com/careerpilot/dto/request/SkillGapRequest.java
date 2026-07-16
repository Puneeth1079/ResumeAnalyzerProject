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
public class SkillGapRequest {

    @NotEmpty(message = "Current skills list cannot be empty")
    private List<String> currentSkills;

    @NotBlank(message = "Target role is required")
    private String targetRole;
}
