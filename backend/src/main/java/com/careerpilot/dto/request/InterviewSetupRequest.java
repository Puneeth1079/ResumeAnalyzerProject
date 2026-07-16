package com.careerpilot.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewSetupRequest {

    @NotBlank(message = "Role is required")
    private String role;

    @NotBlank(message = "Experience level is required")
    private String experienceLevel; // FRESHER, JUNIOR, MID, SENIOR, LEAD

    @NotBlank(message = "Company type is required")
    private String companyType; // STARTUP, PRODUCT, SERVICE, FAANG, MNC

    @Min(value = 3, message = "Count must be at least 3")
    @Max(value = 20, message = "Count must be at most 20")
    @Builder.Default
    private Integer questionCount = 10;
}
