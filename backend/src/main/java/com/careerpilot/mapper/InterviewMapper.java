package com.careerpilot.mapper;

import com.careerpilot.dto.response.InterviewQuestionDTO;
import com.careerpilot.dto.response.InterviewSessionDTO;
import com.careerpilot.entity.InterviewQuestion;
import com.careerpilot.entity.InterviewSession;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class InterviewMapper {

    @Autowired
    protected ObjectMapper objectMapper;

    public InterviewSessionDTO toSessionDto(InterviewSession session) {
        if (session == null) {
            return null;
        }
        return InterviewSessionDTO.builder()
                .uuid(session.getUuid())
                .role(session.getRole())
                .experienceLevel(session.getExperienceLevel() != null ? session.getExperienceLevel().name() : null)
                .companyType(session.getCompanyType() != null ? session.getCompanyType().name() : null)
                .questionCount(session.getQuestionCount())
                .createdAt(session.getCreatedAt())
                .questions(session.getQuestions() != null ? 
                        session.getQuestions().stream().map(this::toQuestionDto).collect(Collectors.toList()) : 
                        Collections.emptyList())
                .build();
    }

    public InterviewQuestionDTO toQuestionDto(InterviewQuestion question) {
        if (question == null) {
            return null;
        }
        return InterviewQuestionDTO.builder()
                .questionText(question.getQuestionText())
                .questionType(question.getQuestionType() != null ? question.getQuestionType().name() : null)
                .difficulty(question.getDifficulty() != null ? question.getDifficulty().name() : null)
                .idealStructure(question.getIdealStructure())
                .commonMistakes(parseList(question.getCommonMistakes()))
                .expectedAnswer(parseExpectedAnswer(question.getExpectedAnswer()))
                .followUpQuestions(parseFollowUps(question.getExpectedAnswer()))
                .evaluationCriteria(parseEvaluationCriteria(question.getExpectedAnswer()))
                .timeToAnswer(parseTimeToAnswer(question.getExpectedAnswer()))
                .build();
    }

    protected List<String> parseList(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return List.of(json);
        }
    }

    protected String parseExpectedAnswer(String text) {
        if (text != null && text.trim().startsWith("{")) {
            try {
                Map<String, Object> map = objectMapper.readValue(text, new TypeReference<Map<String, Object>>() {});
                return (String) map.getOrDefault("expectedAnswer", text);
            } catch (Exception e) {
                return text;
            }
        }
        return text;
    }

    protected List<String> parseFollowUps(String text) {
        if (text != null && text.trim().startsWith("{")) {
            try {
                Map<String, Object> map = objectMapper.readValue(text, new TypeReference<Map<String, Object>>() {});
                Object followUps = map.get("followUpQuestions");
                if (followUps instanceof List) {
                    return (List<String>) followUps;
                }
            } catch (Exception ignored) {}
        }
        return Collections.emptyList();
    }

    protected String parseEvaluationCriteria(String text) {
        if (text != null && text.trim().startsWith("{")) {
            try {
                Map<String, Object> map = objectMapper.readValue(text, new TypeReference<Map<String, Object>>() {});
                return (String) map.get("evaluationCriteria");
            } catch (Exception ignored) {}
        }
        return "Not specified";
    }

    protected String parseTimeToAnswer(String text) {
        if (text != null && text.trim().startsWith("{")) {
            try {
                Map<String, Object> map = objectMapper.readValue(text, new TypeReference<Map<String, Object>>() {});
                return (String) map.get("timeToAnswer");
            } catch (Exception ignored) {}
        }
        return "2 minutes";
    }
}
