package com.careerpilot.util;

import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class PromptBuilder {

    public String buildResumeAnalysisPrompt(String resumeText, String targetRole) {
        return """
            You are an expert ATS system and professional resume coach with 15 years of experience 
            at top tech companies. Analyze the following resume and return a structured JSON response.
            
            RESUME TEXT:
            %s
            
            TARGET ROLE (if provided): %s
            
            Return ONLY valid JSON with this exact structure (no markdown, no explanation):
            {
              "atsScore": <integer 0-100>,
              "qualityScore": <integer 0-100>,
              "industryReadinessScore": <integer 0-100>,
              "extractedSkills": ["skill1", "skill2"],
              "missingSkills": ["skill1", "skill2"],
              "experience": {
                "totalYears": <number>,
                "roles": ["role1", "role2"],
                "summary": "<2 sentence summary>"
              },
              "education": {
                "highestDegree": "<degree>",
                "institutions": ["inst1"],
                "summary": "<summary>"
              },
              "grammarSuggestions": [
                { "issue": "<issue>", "suggestion": "<fix>", "severity": "LOW|MEDIUM|HIGH" }
              ],
              "formattingSuggestions": [
                { "issue": "<issue>", "suggestion": "<fix>" }
              ],
              "improvementRecommendations": [
                { "area": "<area>", "recommendation": "<specific action>", "impact": "HIGH|MEDIUM|LOW" }
              ],
              "strengthAreas": ["strength1", "strength2"],
              "overallFeedback": "<2-3 sentences of honest overall assessment>"
            }
            """.formatted(resumeText, targetRole != null ? targetRole : "General Software Engineering");
    }

    public String buildJobMatchPrompt(String resumeText, String jobDescription) {
        return """
            You are a senior technical recruiter. Compare this resume against the job description 
            and return a structured JSON analysis.
            
            RESUME:
            %s
            
            JOB DESCRIPTION:
            %s
            
            Return ONLY valid JSON:
            {
              "matchPercentage": <integer 0-100>,
              "missingKeywords": ["keyword1"],
              "missingSkills": ["skill1"],
              "matchingSkills": ["skill1"],
              "recruiterInsights": [
                { "insight": "<specific recruiter observation>", "type": "POSITIVE|CONCERN|SUGGESTION" }
              ],
              "suggestedImprovements": [
                { "section": "<Resume Section>", "suggestion": "<specific text change>" }
              ],
              "hiringLikelihood": "HIGH|MEDIUM|LOW",
              "hiringRationale": "<2 sentence explanation>"
            }
            """.formatted(resumeText, jobDescription);
    }

    public String buildInterviewQuestionsPrompt(String role, String experienceLevel, 
                                                 String companyType, int count) {
        return """
            You are a senior technical interviewer at a %s company. Generate %d interview questions 
            for a %s %s position.
            
            Return ONLY valid JSON:
            {
              "questions": [
                {
                  "questionText": "<specific, realistic interview question>",
                  "questionType": "TECHNICAL|HR|SCENARIO|SYSTEM_DESIGN",
                  "difficulty": "EASY|MEDIUM|HARD",
                  "expectedAnswer": "<comprehensive expected answer>",
                  "idealStructure": "<how to structure the answer, e.g., STAR method>",
                  "commonMistakes": ["mistake1", "mistake2"],
                  "followUpQuestions": ["follow-up 1", "follow-up 2"],
                  "evaluationCriteria": "<what interviewers look for>",
                  "timeToAnswer": "<suggested time in minutes>"
                }
              ]
            }
            
            Distribute: 50%% TECHNICAL, 20%% HR, 20%% SCENARIO, 10%% SYSTEM_DESIGN
            Ensure questions are SPECIFIC to the role, not generic.
            """.formatted(companyType, count, experienceLevel, role);
    }

    public String buildMockEvaluationPrompt(String question, String questionType, String userAnswer) {
        return """
            You are a technical interviewer evaluating a candidate's response. 
            Be honest but constructive.
            
            QUESTION: %s
            QUESTION TYPE: %s
            CANDIDATE'S ANSWER: %s
            
            Return ONLY valid JSON:
            {
              "score": <integer 0-10>,
              "communication": <integer 0-10>,
              "technicalAccuracy": <integer 0-10>,
              "completeness": <integer 0-10>,
              "strengths": ["strength1"],
              "improvements": ["specific improvement 1"],
              "betterAnswer": "<how a top candidate would answer this>",
              "keyMissingPoints": ["missing point 1"],
              "encouragement": "<1 sentence motivational feedback>"
            }
            """.formatted(question, questionType, userAnswer);
    }

    public String buildSkillGapPrompt(List<String> currentSkills, String targetRole) {
        return """
            You are a career development expert. Analyze the skill gap between current skills 
            and the target role requirements.
            
            CURRENT SKILLS: %s
            TARGET ROLE: %s
            
            Return ONLY valid JSON:
            {
              "requiredSkills": ["skill1"],
              "missingSkills": [
                { "skill": "<skill>", "priority": "CRITICAL|HIGH|MEDIUM|LOW", 
                  "reason": "<why this skill is needed>", "estimatedLearningTime": "<e.g., 2 weeks>" }
              ],
              "transferableSkills": ["skill already partially applicable"],
              "recommendedTechnologies": [
                { "technology": "<tech>", "reason": "<why>", "learningResources": ["resource1"] }
              ],
              "readinessPercentage": <integer 0-100>,
              "estimatedTimeToReady": "<e.g., 3-4 months>",
              "prioritizedLearningPath": ["Step 1: ...", "Step 2: ..."]
            }
            """.formatted(currentSkills.toString(), targetRole);
    }

    public String buildRoadmapPrompt(String targetRole, List<String> missingSkills, int days) {
        return """
            Create a detailed %d-day learning roadmap for someone targeting a %s role.
            Missing skills to address: %s
            
            Return ONLY valid JSON:
            {
              "roadmapTitle": "<catchy roadmap title>",
              "targetRole": "%s",
              "durationDays": %d,
              "weeks": [
                {
                  "weekNumber": 1,
                  "theme": "<week focus theme>",
                  "days": [
                    {
                      "day": 1,
                      "topic": "<specific topic>",
                      "objectives": ["objective1"],
                      "resources": [
                        { "type": "VIDEO|ARTICLE|DOCUMENTATION|COURSE", "title": "<title>", 
                          "url": "<real URL if known, else null>", "estimatedTime": "<30 mins>" }
                      ],
                      "practiceTask": "<specific hands-on task>",
                      "checkpoint": "<how to know you've learned this>"
                    }
                  ],
                  "weeklyProject": "<mini project to build this week>",
                  "milestones": ["milestone1"]
                }
              ],
              "certifications": [
                { "name": "<cert name>", "provider": "<provider>", "timeline": "<when to take>", 
                  "url": "<cert URL>" }
              ],
              "finalProject": "<capstone project idea to showcase all skills>"
            }
            """.formatted(days, targetRole, missingSkills.toString(), targetRole, days);
    }
}
