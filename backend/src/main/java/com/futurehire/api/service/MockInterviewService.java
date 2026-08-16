package com.futurehire.api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.futurehire.api.model.InterviewResult;
import com.futurehire.api.model.User;
import com.futurehire.api.repository.InterviewResultRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class MockInterviewService {

    private final InterviewResultRepository repository;
    private final AiService aiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public MockInterviewService(InterviewResultRepository repository, AiService aiService) {
        this.repository = repository;
        this.aiService = aiService;
    }

    public String startInterview(String role) {
        return aiService.getMockQuestions(role);
    }

    public InterviewResult submitInterview(User user, String role, String answersJson) {
        String feedbackJson = aiService.evaluateMockAnswers(role, answersJson);

        int score = 70;
        try {
            Map<String, Object> map = objectMapper.readValue(feedbackJson, Map.class);
            if (map.containsKey("score")) {
                score = ((Number) map.get("score")).intValue();
            }
        } catch (Exception e) {
            // Error extracting score, fallback to default
        }

        InterviewResult result = InterviewResult.builder()
                .user(user)
                .role(role)
                .date(LocalDateTime.now())
                .score(score)
                .feedbackJson(feedbackJson)
                .build();

        return repository.save(result);
    }

    public List<InterviewResult> getResults(User user) {
        return repository.findByUserIdOrderByDateDesc(user.getId());
    }
}
