package com.careerpilot.dto.response;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ResumeDTO {
    private String uuid;
    private String originalFilename;
    private String status;
    private LocalDateTime uploadedAt;
}
