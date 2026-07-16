package com.careerpilot.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "resume_analyses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false, unique = true)
    private Resume resume;

    @Column(name = "ats_score")
    private Integer atsScore;

    @Column(name = "quality_score")
    private Integer qualityScore;

    @Column(name = "industry_readiness_score")
    private Integer industryReadinessScore;

    @Column(name = "extracted_skills", columnDefinition = "JSON")
    private String extractedSkills;

    @Column(name = "missing_skills", columnDefinition = "JSON")
    private String missingSkills;

    @Column(name = "grammar_suggestions", columnDefinition = "JSON")
    private String grammarSuggestions;

    @Column(name = "formatting_suggestions", columnDefinition = "JSON")
    private String formattingSuggestions;

    @Column(name = "improvement_recommendations", columnDefinition = "JSON")
    private String improvementRecommendations;

    @Column(name = "experience_summary", columnDefinition = "TEXT")
    private String experienceSummary;

    @Column(name = "education_summary", columnDefinition = "TEXT")
    private String educationSummary;

    @Lob
    @Column(name = "raw_ai_response", columnDefinition = "LONGTEXT")
    private String rawAiResponse;

    @Column(name = "analyzed_at", updatable = false)
    private LocalDateTime analyzedAt;

    @PrePersist
    protected void onCreate() {
        analyzedAt = LocalDateTime.now();
    }
}
