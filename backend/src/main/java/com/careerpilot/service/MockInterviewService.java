package com.careerpilot.service;

import com.careerpilot.dto.request.MockAnswerRequest;
import com.careerpilot.dto.response.MockEvaluationDTO;
import com.careerpilot.dto.response.MockInterviewSessionDTO;
import com.careerpilot.dto.response.MockInterviewSessionDTO.MockAnswerDTO;
import com.careerpilot.entity.MockAnswer;
import com.careerpilot.entity.MockInterviewSession;
import com.careerpilot.entity.InterviewQuestion;
import com.careerpilot.entity.User;
import com.careerpilot.exception.ResourceNotFoundException;
import com.careerpilot.repository.MockAnswerRepository;
import com.careerpilot.repository.MockInterviewSessionRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MockInterviewService {

    private final MockInterviewSessionRepository sessionRepository;
    private final MockAnswerRepository answerRepository;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    private static final int TOTAL_QUESTIONS = 5;

    @Transactional
    public Map<String, Object> startSession(String role, String experienceLevel, User user) {
        MockInterviewSession session = MockInterviewSession.builder()
                .user(user)
                .role(role)
                .status(MockInterviewSession.Status.IN_PROGRESS)
                .build();

        session = sessionRepository.save(session);

        // Call Gemini to get the first question
        String prompt = """
            You are a technical interviewer. Generate 1 interview question for a %s role candidate at %s experience level.
            Return ONLY a valid JSON object matching this structure (no markdown, no other text):
            {
              "questionText": "<the question>",
              "questionType": "TECHNICAL|HR|SCENARIO|SYSTEM_DESIGN",
              "difficulty": "EASY|MEDIUM|HARD"
            }
            """.formatted(role, experienceLevel);

        String responseText = aiService.matchJob(role, prompt); // Reuse Gemini match helper for generic calls
        
        try {
            JsonNode root = objectMapper.readTree(responseText);
            Map<String, Object> response = new HashMap<>();
            response.put("sessionId", session.getUuid());
            
            Map<String, String> firstQuestion = new HashMap<>();
            firstQuestion.put("questionText", root.path("questionText").asText("What is your experience with " + role + "?"));
            firstQuestion.put("questionType", root.path("questionType").asText("TECHNICAL"));
            firstQuestion.put("difficulty", root.path("difficulty").asText("MEDIUM"));
            
            response.put("firstQuestion", firstQuestion);
            return response;
        } catch (Exception e) {
            log.error("Failed to generate first question", e);
            throw new RuntimeException("Failed to start mock interview", e);
        }
    }

    @Transactional
    public Map<String, Object> submitAnswer(String uuid, MockAnswerRequest request, User user) {
        MockInterviewSession session = sessionRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Mock interview session not found"));

        if (!session.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized access to session");
        }

        if (session.getStatus() != MockInterviewSession.Status.IN_PROGRESS) {
            throw new IllegalStateException("Interview session is already completed or abandoned");
        }

        // 1. Evaluate current answer
        String evalResponse = aiService.evaluateMockAnswer(request.getQuestionText(), request.getQuestionType(), request.getUserAnswer());

        MockEvaluationDTO evaluation;
        try {
            JsonNode root = objectMapper.readTree(evalResponse);
            evaluation = MockEvaluationDTO.builder()
                    .score(root.path("score").asInt(5))
                    .communication(root.path("communication").asInt(5))
                    .technicalAccuracy(root.path("technicalAccuracy").asInt(5))
                    .completeness(root.path("completeness").asInt(5))
                    .strengths(objectMapper.convertValue(root.path("strengths"), new TypeReference<List<String>>(){}))
                    .improvements(objectMapper.convertValue(root.path("improvements"), new TypeReference<List<String>>(){}))
                    .betterAnswer(root.path("betterAnswer").asText(""))
                    .keyMissingPoints(objectMapper.convertValue(root.path("keyMissingPoints"), new TypeReference<List<String>>(){}))
                    .encouragement(root.path("encouragement").asText(""))
                    .build();
        } catch (Exception e) {
            log.error("Failed to parse evaluation response", e);
            evaluation = MockEvaluationDTO.builder()
                    .score(5)
                    .communication(5)
                    .technicalAccuracy(5)
                    .completeness(5)
                    .strengths(List.of("Good effort"))
                    .improvements(List.of("Details could be improved"))
                    .betterAnswer("N/A")
                    .keyMissingPoints(List.of("N/A"))
                    .encouragement("Keep going!")
                    .build();
        }

        // 2. Save MockAnswer
        MockAnswer mockAnswer = MockAnswer.builder()
                .session(session)
                .questionText(request.getQuestionText())
                .questionType(InterviewQuestion.QuestionType.valueOf(request.getQuestionType().toUpperCase()))
                .userAnswer(request.getUserAnswer())
                .aiEvaluation(evalResponse)
                .score(evaluation.getScore())
                .build();

        answerRepository.save(mockAnswer);

        List<MockAnswer> answers = answerRepository.findBySessionId(session.getId());
        int answeredCount = answers.size();

        Map<String, Object> response = new HashMap<>();
        response.put("evaluation", evaluation);

        if (answeredCount >= TOTAL_QUESTIONS) {
            // End interview session
            session.setStatus(MockInterviewSession.Status.COMPLETED);
            session.setCompletedAt(LocalDateTime.now());

            // Compute overall scores
            double avgScore = answers.stream().mapToInt(MockAnswer::getScore).average().orElse(5.0);
            session.setOverallScore((int) Math.round(avgScore));

            // Default scores for session
            session.setCommunicationScore((int) Math.round(avgScore));
            session.setTechnicalAccuracyScore((int) Math.round(avgScore));
            session.setConfidenceScore((int) Math.round(avgScore));
            session.setCompletenessScore((int) Math.round(avgScore));
            
            // Call AI for final feedback
            String feedbackPrompt = "Write a constructive 3-sentence summary feedback for a mock interview candidate for role " + session.getRole() + " who obtained an overall score of " + session.getOverallScore() + "/10.";
            String finalFeedback = aiService.matchJob(session.getRole(), feedbackPrompt);
            session.setFinalFeedback(finalFeedback);

            sessionRepository.save(session);

            response.put("nextQuestion", null);
            response.put("isComplete", true);
        } else {
            // Generate next question
            String historyLog = answers.stream()
                    .map(a -> "Q: " + a.getQuestionText() + " -> A: " + a.getUserAnswer())
                    .collect(Collectors.joining("\n"));

            String nextQuestionPrompt = """
                You are a technical interviewer. Given the history of the interview questions and answers, generate the next interview question (Question %d of %d) for a %s role candidate at %s experience level. Do not repeat previous questions.
                
                INTERVIEW HISTORY:
                %s

                Return ONLY a valid JSON object matching this structure (no markdown, no other text):
                {
                  "questionText": "<the question>",
                  "questionType": "TECHNICAL|HR|SCENARIO|SYSTEM_DESIGN",
                  "difficulty": "EASY|MEDIUM|HARD"
                }
                """.formatted(answeredCount + 1, TOTAL_QUESTIONS, session.getRole(), "MID", historyLog);

            String nextResponseText = aiService.matchJob(session.getRole(), nextQuestionPrompt);

            try {
                JsonNode nextRoot = objectMapper.readTree(nextResponseText);
                Map<String, String> nextQuestion = new HashMap<>();
                nextQuestion.put("questionText", nextRoot.path("questionText").asText("Can you describe a challenging project you worked on?"));
                nextQuestion.put("questionType", nextRoot.path("questionType").asText("SCENARIO"));
                nextQuestion.put("difficulty", nextRoot.path("difficulty").asText("MEDIUM"));
                
                response.put("nextQuestion", nextQuestion);
            } catch (Exception e) {
                log.error("Failed to parse next question, using fallback", e);
                Map<String, String> fallbackQuestion = new HashMap<>();
                fallbackQuestion.put("questionText", "Can you describe a challenging project you worked on?");
                fallbackQuestion.put("questionType", "SCENARIO");
                fallbackQuestion.put("difficulty", "MEDIUM");
                response.put("nextQuestion", fallbackQuestion);
            }
            
            response.put("isComplete", false);
        }

        return response;
    }

    public MockInterviewSessionDTO getScorecard(String uuid, User user) {
        MockInterviewSession session = sessionRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Mock interview session not found"));

        if (!session.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized access to scorecard");
        }

        List<MockAnswer> answers = answerRepository.findBySessionId(session.getId());

        List<MockAnswerDTO> answerDTOs = answers.stream().map(a -> {
            Object parsedEval = null;
            try {
                parsedEval = objectMapper.readValue(a.getAiEvaluation(), Object.class);
            } catch (Exception ignored) {}

            return MockAnswerDTO.builder()
                    .questionText(a.getQuestionText())
                    .questionType(a.getQuestionType().name())
                    .userAnswer(a.getUserAnswer())
                    .aiEvaluation(parsedEval)
                    .score(a.getScore())
                    .answeredAt(a.getAnsweredAt())
                    .build();
        }).collect(Collectors.toList());

        return MockInterviewSessionDTO.builder()
                .uuid(session.getUuid())
                .role(session.getRole())
                .status(session.getStatus().name())
                .communicationScore(session.getCommunicationScore())
                .technicalAccuracyScore(session.getTechnicalAccuracyScore())
                .confidenceScore(session.getConfidenceScore())
                .completenessScore(session.getCompletenessScore())
                .overallScore(session.getOverallScore())
                .finalFeedback(session.getFinalFeedback())
                .startedAt(session.getStartedAt())
                .completedAt(session.getCompletedAt())
                .answers(answerDTOs)
                .build();
    }

    public Page<MockInterviewSessionDTO> getSessions(User user, Pageable pageable) {
        Page<MockInterviewSession> sessions = sessionRepository.findByUserId(user.getId(), pageable);
        return sessions.map(s -> {
            return MockInterviewSessionDTO.builder()
                    .uuid(s.getUuid())
                    .role(s.getRole())
                    .status(s.getStatus().name())
                    .overallScore(s.getOverallScore())
                    .startedAt(s.getStartedAt())
                    .build();
        });
    }
}
