package com.careerpilot.service;

import com.careerpilot.dto.request.InterviewSetupRequest;
import com.careerpilot.dto.response.InterviewSessionDTO;
import com.careerpilot.entity.InterviewQuestion;
import com.careerpilot.entity.InterviewSession;
import com.careerpilot.entity.User;
import com.careerpilot.exception.ResourceNotFoundException;
import com.careerpilot.mapper.InterviewMapper;
import com.careerpilot.repository.InterviewQuestionRepository;
import com.careerpilot.repository.InterviewSessionRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final AiService aiService;
    private final InterviewMapper interviewMapper;
    private final ObjectMapper objectMapper;

    @Transactional
    public InterviewSessionDTO generateSession(InterviewSetupRequest request, User user) {
        String aiResponse = aiService.generateInterviewQuestions(
                request.getRole(),
                request.getExperienceLevel(),
                request.getCompanyType(),
                request.getQuestionCount()
        );

        try {
            InterviewSession session = InterviewSession.builder()
                    .user(user)
                    .role(request.getRole())
                    .experienceLevel(InterviewSession.ExperienceLevel.valueOf(request.getExperienceLevel().toUpperCase()))
                    .companyType(InterviewSession.CompanyType.valueOf(request.getCompanyType().toUpperCase()))
                    .questionCount(request.getQuestionCount())
                    .build();

            session = sessionRepository.save(session);

            JsonNode root = objectMapper.readTree(aiResponse);
            JsonNode questionsNode = root.path("questions");

            List<InterviewQuestion> questions = new ArrayList<>();
            int order = 1;
            for (JsonNode qNode : questionsNode) {
                // To keep all fields (followUps, timeToAnswer, etc.), serialize the node as the expectedAnswer field
                String serializedDetails = qNode.toString();

                InterviewQuestion question = InterviewQuestion.builder()
                        .session(session)
                        .questionText(qNode.path("questionText").asText("No question text"))
                        .questionType(InterviewQuestion.QuestionType.valueOf(qNode.path("questionType").asText("TECHNICAL").toUpperCase()))
                        .difficulty(InterviewQuestion.Difficulty.valueOf(qNode.path("difficulty").asText("MEDIUM").toUpperCase()))
                        .expectedAnswer(serializedDetails) // holds full JSON details
                        .idealStructure(qNode.path("idealStructure").asText(""))
                        .commonMistakes(qNode.path("commonMistakes").toString())
                        .displayOrder(order++)
                        .build();

                questions.add(questionRepository.save(question));
            }

            session.setQuestions(questions);
            return interviewMapper.toSessionDto(session);
        } catch (Exception e) {
            log.error("Failed to generate and parse interview questions", e);
            throw new RuntimeException("Failed to generate interview questions", e);
        }
    }

    public Page<InterviewSessionDTO> getSessions(User user, Pageable pageable) {
        Page<InterviewSession> sessions = sessionRepository.findByUserId(user.getId(), pageable);
        return sessions.map(interviewMapper::toSessionDto);
    }

    public InterviewSessionDTO getSession(String uuid, User user) {
        InterviewSession session = sessionRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found"));
        
        if (!session.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized access to session");
        }

        return interviewMapper.toSessionDto(session);
    }
}
