package com.futurehire.api.controller;

import com.futurehire.api.model.*;
import com.futurehire.api.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;
    private final MockInterviewService mockInterviewService;
    private final ProfileService profileService;
    private final UserService userService;

    public AiController(AiService aiService, MockInterviewService mockInterviewService,
                        ProfileService profileService, UserService userService) {
        this.aiService = aiService;
        this.mockInterviewService = mockInterviewService;
        this.profileService = profileService;
        this.userService = userService;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current authenticated user not found"));
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody ChatRequest request) {
        User user = getCurrentUser();
        Profile profile = profileService.getOrCreateProfile(user);
        
        String context = String.format("Name: %s, Skills: %s, Education: %s, Experience: %s, Preferred Role: %s",
                user.getName(), profile.getSkills(), profile.getEducation(), profile.getExperience(), profile.getPreferredJobRole());

        String response = aiService.chat(request.getMessage(), context);
        
        Map<String, String> body = new HashMap<>();
        body.put("response", response);
        return ResponseEntity.ok(body);
    }

    @GetMapping("/mock-interview/start")
    public ResponseEntity<?> startInterview(@RequestParam("role") String role) {
        String questionsJson = mockInterviewService.startInterview(role);
        // Clean markdown backticks if returned in raw string
        if (questionsJson.startsWith("```")) {
            questionsJson = questionsJson.replaceAll("```json|```", "").trim();
        }
        return ResponseEntity.ok().body(questionsJson);
    }

    @PostMapping("/mock-interview/submit")
    public ResponseEntity<?> submitInterview(@RequestBody MockSubmissionRequest request) {
        try {
            User user = getCurrentUser();
            InterviewResult result = mockInterviewService.submitInterview(user, request.getRole(), request.getAnswersJson());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to parse and evaluate mock answers: " + e.getMessage());
        }
    }

    @GetMapping("/mock-interview/history")
    public ResponseEntity<List<InterviewResult>> getInterviewHistory() {
        User user = getCurrentUser();
        return ResponseEntity.ok(mockInterviewService.getResults(user));
    }

    // DTO Classes
    public static class ChatRequest {
        private String message;
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class MockSubmissionRequest {
        private String role;
        private String answersJson;

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getAnswersJson() { return answersJson; }
        public void setAnswersJson(String answersJson) { this.answersJson = answersJson; }
    }
}
