package com.futurehire.api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiService {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // ==========================================
    // RESUME ANALYSIS SERVICE
    // ==========================================
    public String analyzeResume(String resumeText) {
        if (StringUtils.hasText(geminiApiKey)) {
            try {
                String prompt = "Analyze the following resume text and extract the details. Return a JSON object ONLY. " +
                        "Do not wrap in markdown or any other tags. " +
                        "The JSON must have the following structure:\n" +
                        "{\n" +
                        "  \"name\": \"Candidate Name (extracted or Guest)\",\n" +
                        "  \"email\": \"Candidate Email (extracted or empty)\",\n" +
                        "  \"skills\": [\"Skill1\", \"Skill2\", ...],\n" +
                        "  \"education\": \"Highest degree and field (extracted)\",\n" +
                        "  \"experience\": \"Brief experience summary (e.g. 2 years as Java Developer or Fresh Graduate)\",\n" +
                        "  \"certifications\": [\"Cert1\", \"Cert2\", ...],\n" +
                        "  \"projects\": [\"Proj1\", \"Proj2\", ...],\n" +
                        "  \"resumeScore\": 85, // Numeric score between 0 and 100\n" +
                        "  \"suggestions\": [\"Suggestion 1\", \"Suggestion 2\", ...]\n" +
                        "}\n\n" +
                        "Resume Text:\n" + resumeText;

                return callGemini(prompt, true);
            } catch (Exception e) {
                // Log and fallback on error
                System.err.println("Gemini API call failed, falling back to mock: " + e.getMessage());
            }
        }
        return getMockResumeAnalysis(resumeText);
    }

    // ==========================================
    // CAREER CHATBOT SERVICE
    // ==========================================
    public String chat(String userMessage, String profileContext) {
        if (StringUtils.hasText(geminiApiKey)) {
            try {
                String prompt = "You are FutureHire AI Career Assistant, a professional career coach. " +
                        "Help the user with their career path, resume improvement, interview prep, or course suggestion. " +
                        "Context about the user profile (skills, education): " + profileContext + "\n\n" +
                        "User: " + userMessage + "\n" +
                        "Assistant:";

                return callGemini(prompt, false);
            } catch (Exception e) {
                System.err.println("Gemini API call failed, falling back to mock: " + e.getMessage());
            }
        }
        return getMockChatResponse(userMessage, profileContext);
    }

    // ==========================================
    // MOCK INTERVIEW SERVICES
    // ==========================================
    public String getMockQuestions(String role) {
        if (StringUtils.hasText(geminiApiKey)) {
            try {
                String prompt = "Generate exactly 4 technical interview questions for the job role: " + role + ". " +
                        "Return a JSON list of questions ONLY, without markdown code block formatting. " +
                        "The JSON must have the following structure:\n" +
                        "[\n" +
                        "  {\"id\": 1, \"question\": \"Question text here\"},\n" +
                        "  {\"id\": 2, \"question\": \"Question text here\"},\n" +
                        "  {\"id\": 3, \"question\": \"Question text here\"},\n" +
                        "  {\"id\": 4, \"question\": \"Question text here\"}\n" +
                        "]";

                return callGemini(prompt, true);
            } catch (Exception e) {
                System.err.println("Gemini API call failed, falling back to mock questions: " + e.getMessage());
            }
        }
        return getMockQuestionsList(role);
    }

    public String evaluateMockAnswers(String role, String qaJson) {
        if (StringUtils.hasText(geminiApiKey)) {
            try {
                String prompt = "Evaluate the candidate's answers for a mock interview for the role of " + role + ". " +
                        "Analyze the questions and answers provided in the JSON input below. " +
                        "Return a JSON evaluation report ONLY, without markdown formatting. " +
                        "The JSON must have the following structure:\n" +
                        "{\n" +
                        "  \"score\": 75, // Overall score out of 100\n" +
                        "  \"overallFeedback\": \"Summary feedback for the candidate...\",\n" +
                        "  \"questionsFeedback\": [\n" +
                        "    {\n" +
                        "      \"question\": \"Question text...\",\n" +
                        "      \"answer\": \"Candidate's answer...\",\n" +
                        "      \"rating\": \"Excellent/Good/Average/Needs Improvement\",\n" +
                        "      \"suggestions\": \"Specific improvement tip for this question...\",\n" +
                        "      \"correctAnswer\": \"Brief explanation of what the correct answer should cover...\"\n" +
                        "    }\n" +
                        "  ]\n" +
                        "}\n\n" +
                        "Input QA data:\n" + qaJson;

                return callGemini(prompt, true);
            } catch (Exception e) {
                System.err.println("Gemini API call failed, falling back to mock evaluation: " + e.getMessage());
            }
        }
        return evaluateMockAnswersLocally(role, qaJson);
    }

    // ==========================================
    // GEMINI HTTP HELPER
    // ==========================================
    private String callGemini(String prompt, boolean expectJson) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Build Payload
        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", prompt);

        Map<String, Object> parts = new HashMap<>();
        parts.put("parts", Collections.singletonList(textPart));

        Map<String, Object> contents = new HashMap<>();
        contents.put("contents", Collections.singletonList(parts));

        if (expectJson) {
            Map<String, Object> generationConfig = new HashMap<>();
            generationConfig.put("responseMimeType", "application/json");
            contents.put("generationConfig", generationConfig);
        }

        String requestBody = objectMapper.writeValueAsString(contents);
        HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
        
        // Parse Gemini Response to extract generated text
        Map<String, Object> respMap = objectMapper.readValue(response.getBody(), Map.class);
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) respMap.get("candidates");
        if (candidates != null && !candidates.isEmpty()) {
            Map<String, Object> candidate = candidates.get(0);
            Map<String, Object> content = (Map<String, Object>) candidate.get("content");
            if (content != null) {
                List<Map<String, Object>> respParts = (List<Map<String, Object>>) content.get("parts");
                if (respParts != null && !respParts.isEmpty()) {
                    String generatedText = (String) respParts.get(0).get("text");
                    // Sometimes Gemini wraps JSON in ```json markdown anyway, strip if needed
                    if (expectJson && generatedText.contains("```")) {
                        generatedText = generatedText.replaceAll("```json|```", "").trim();
                    }
                    return generatedText;
                }
            }
        }
        throw new RuntimeException("Empty response from Gemini API");
    }

    // ==========================================
    // MOCK REGEX ENGINE & FALLBACKS
    // ==========================================
    private String getMockResumeAnalysis(String text) {
        String lowerText = text.toLowerCase();
        List<String> detectedSkills = new ArrayList<>();
        
        // Common skills database
        String[] skillKeywords = {
            "java", "spring boot", "mysql", "sql", "hibernate", "jpa", "react", "html", "css", 
            "javascript", "git", "docker", "aws", "microservices", "python", "node", "express", 
            "typescript", "bootstrap", "vue", "angular", "kotlin", "swift", "mongodb", "postgresql"
        };
        
        for (String skill : skillKeywords) {
            if (lowerText.contains(skill)) {
                // Capitalize properly
                if (skill.equals("spring boot")) detectedSkills.add("Spring Boot");
                else if (skill.equals("mysql")) detectedSkills.add("MySQL");
                else if (skill.equals("postgresql")) detectedSkills.add("PostgreSQL");
                else if (skill.equals("mongodb")) detectedSkills.add("MongoDB");
                else if (skill.equals("aws")) detectedSkills.add("AWS");
                else if (skill.equals("html")) detectedSkills.add("HTML");
                else if (skill.equals("css")) detectedSkills.add("CSS");
                else if (skill.equals("jpa")) detectedSkills.add("JPA");
                else if (skill.equals("git")) detectedSkills.add("Git");
                else if (skill.equals("javascript")) detectedSkills.add("JavaScript");
                else if (skill.equals("typescript")) detectedSkills.add("TypeScript");
                else if (skill.equals("microservices")) detectedSkills.add("Microservices");
                else detectedSkills.add(Character.toUpperCase(skill.charAt(0)) + skill.substring(1));
            }
        }
        
        if (detectedSkills.isEmpty()) {
            detectedSkills.addAll(Arrays.asList("Java", "SQL", "HTML", "CSS"));
        }

        // Education detection
        String education = "Bachelor of Science in Computer Science";
        if (lowerText.contains("b.tech") || lowerText.contains("btech") || lowerText.contains("technology")) {
            education = "Bachelor of Technology (Computer Science)";
        } else if (lowerText.contains("m.tech") || lowerText.contains("mtech")) {
            education = "Master of Technology (Computer Science)";
        } else if (lowerText.contains("mca") || lowerText.contains("computer applications")) {
            education = "Master of Computer Applications";
        } else if (lowerText.contains("mba")) {
            education = "Master of Business Administration";
        }

        // Experience extraction
        String experience = "Fresh Graduate";
        Pattern expPattern = Pattern.compile("(\\d+)\\+?\\s*years?\\s*(of)?\\s*experience");
        Matcher expMatcher = expPattern.matcher(lowerText);
        if (expMatcher.find()) {
            experience = expMatcher.group(1) + "+ Years of Experience";
        } else if (lowerText.contains("intern") || lowerText.contains("internship")) {
            experience = "Entry Level (Internship Experience)";
        }

        // Name and Email extraction
        String name = "Job Seeker";
        Pattern namePattern = Pattern.compile("name\\s*:\\s*([a-zA-Z\\s]+)");
        Matcher nameMatcher = namePattern.matcher(lowerText);
        if (nameMatcher.find()) {
            name = nameMatcher.group(1).trim();
        }

        String email = "";
        Pattern emailPattern = Pattern.compile("([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})");
        Matcher emailMatcher = emailPattern.matcher(lowerText);
        if (emailMatcher.find()) {
            email = emailMatcher.group(1).trim();
        }

        int score = 65 + (detectedSkills.size() * 3);
        if (score > 98) score = 98;

        List<String> suggestions = new ArrayList<>();
        if (!lowerText.contains("certific")) suggestions.add("Add professional certifications (e.g. AWS, Oracle) to boost profile.");
        if (!lowerText.contains("github") && !lowerText.contains("git")) suggestions.add("Include links to your GitHub or portfolio websites.");
        if (detectedSkills.size() < 6) suggestions.add("List more backend/frontend core technical skills.");
        if (!lowerText.contains("project")) suggestions.add("Include detailed technical projects with technical stacks mentioned.");
        if (suggestions.isEmpty()) {
            suggestions.add("Summarize your profile with an objective statements.");
            suggestions.add("Add quantifiers to project results (e.g., 'improved performance by 20%').");
        }

        List<String> projects = new ArrayList<>();
        if (lowerText.contains("project")) {
            projects.add("E-commerce Backend Application");
        } else {
            projects.add("Personal Portfolio Website");
        }

        try {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("name", name);
            map.put("email", email);
            map.put("skills", detectedSkills);
            map.put("education", education);
            map.put("experience", experience);
            map.put("certifications", Arrays.asList("None Listed"));
            map.put("projects", projects);
            map.put("resumeScore", score);
            map.put("suggestions", suggestions);
            return objectMapper.writeValueAsString(map);
        } catch (Exception e) {
            return "{}";
        }
    }

    private String getMockChatResponse(String msg, String ctx) {
        String lowerMsg = msg.toLowerCase();
        if (lowerMsg.contains("resume") || lowerMsg.contains("cv")) {
            return "To optimize your resume, make sure you:\n" +
                    "1. Highlight core technical skills (like Java, Spring Boot, React) right at the top.\n" +
                    "2. Use bullet points starting with strong action verbs for your projects.\n" +
                    "3. Add links to GitHub and LinkedIn.\n" +
                    "Would you like me to review details of a specific project you want to add?";
        }
        if (lowerMsg.contains("java") || lowerMsg.contains("backend")) {
            return "For Java/Backend Developers, I recommend mastering:\n" +
                    "1. Core Java & OOP concepts (HashMap internals, JVM architecture, Multithreading).\n" +
                    "2. Spring Boot framework (REST APIs, Dependency Injection, Spring Data JPA).\n" +
                    "3. Relational databases (MySQL/PostgreSQL) and SQL queries.\n" +
                    "4. Microservices architecture, Docker, and basic AWS services.\n" +
                    "Try taking our Mock Interview for 'Java Developer' to test your current knowledge!";
        }
        if (lowerMsg.contains("interview") || lowerMsg.contains("prepare")) {
            return "Preparing for interviews is all about practice! Here is my checklist:\n" +
                    "1. DSA: Practice basic arrays, strings, hash maps, and trees on Leetcode.\n" +
                    "2. Core Concepts: Revise databases, operating systems, and networks.\n" +
                    "3. Projects: Be ready to explain your system architecture and why you made specific tech choices.\n" +
                    "You can use the 'Mock Interview' tab in FutureHire AI to practice answering questions and get immediate AI feedback!";
        }
        if (lowerMsg.contains("react") || lowerMsg.contains("frontend")) {
            return "To stand out as a Frontend Developer, focus on:\n" +
                    "1. Advanced JavaScript (ES6+, Closures, Async/Await).\n" +
                    "2. React Core concepts (Hooks, State Management like Redux/Context, Virtual DOM).\n" +
                    "3. Responsive CSS (Flexbox, CSS Grid, animations).\n" +
                    "4. Build tools (Vite, Webpack) and unit testing (Jest/React Testing Library).";
        }

        return "Hi there! I am your FutureHire AI Career Assistant. I can help you with:\n" +
                "• Analyzing your skills and identifying learning paths\n" +
                "• Structuring your resume and suggesting improvements\n" +
                "• Preparing for mock interviews\n" +
                "• Providing recommendations for Java, React, or Python roles.\n\n" +
                "What would you like to explore today?";
    }

    private String getMockQuestionsList(String role) {
        String cleanRole = role.toLowerCase();
        List<Map<String, Object>> questions = new ArrayList<>();
        if (cleanRole.contains("java") || cleanRole.contains("backend")) {
            questions.add(createQ(1, "What is the difference between HashMap and Hashtable? Explain how HashMap handles collision."));
            questions.add(createQ(2, "Explain Spring Boot Dependency Injection (DI) and the difference between @Component and @Bean."));
            questions.add(createQ(3, "What is Hibernate Lazy Loading vs Eager Loading? How do you prevent N+1 query problem?"));
            questions.add(createQ(4, "Explain what RestTemplate and WebClient are, and how they differ in executing REST API requests."));
        } else if (cleanRole.contains("react") || cleanRole.contains("frontend")) {
            questions.add(createQ(1, "What is the Virtual DOM and how does React reconciliation process work?"));
            questions.add(createQ(2, "Explain React Hooks, specifically useEffect dependency arrays and rules of hooks."));
            questions.add(createQ(3, "How does React Context API compare to Redux for global state management? When should you use which?"));
            questions.add(createQ(4, "What are the ways to optimize a slow React application? Mention memoization techniques."));
        } else {
            questions.add(createQ(1, "Explain the core concepts of Object-Oriented Programming (OOP) and why they are useful."));
            questions.add(createQ(2, "What are RESTful API constraints and how do you design a secure web endpoint?"));
            questions.add(createQ(3, "Describe Git merge vs Git rebase. In what scenarios would you choose one over the other?"));
            questions.add(createQ(4, "What is database normalization and when is it appropriate to denormalize database tables?"));
        }

        try {
            return objectMapper.writeValueAsString(questions);
        } catch (Exception e) {
            return "[]";
        }
    }

    private Map<String, Object> createQ(int id, String q) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", id);
        map.put("question", q);
        return map;
    }

    private String evaluateMockAnswersLocally(String role, String qaJson) {
        try {
            List<Map<String, Object>> qaList = objectMapper.readValue(qaJson, List.class);
            List<Map<String, Object>> feedbackList = new ArrayList<>();
            int totalScore = 0;

            for (Map<String, Object> qa : qaList) {
                String question = (String) qa.get("question");
                String answer = (String) qa.get("answer");
                if (answer == null) answer = "";

                String rating = "Average";
                String suggestions = "Explain with code examples or use key terminologies.";
                String correctAnswer = "Should explain the core architectural principles, usage scenarios, and performance trade-offs.";
                int qScore = 60;

                String lowerAns = answer.toLowerCase();

                // Simple keyword check based on common questions
                if (question.contains("HashMap") || question.contains("collision")) {
                    correctAnswer = "HashMap is unsynchronized and allows null keys/values; Hashtable is synchronized. Collision is resolved using chaining with linked list (or red-black trees in Java 8+).";
                    if (lowerAns.contains("synchronized") || lowerAns.contains("null") || lowerAns.contains("collision") || lowerAns.contains("tree")) {
                        rating = "Excellent";
                        suggestions = "Excellent explanation of synchronization differences and bucket collision handling.";
                        qScore = 95;
                    } else if (lowerAns.length() > 20) {
                        rating = "Good";
                        suggestions = "Good, but add details about the internal bucket collision resolution using nodes/linked lists.";
                        qScore = 80;
                    }
                } else if (question.contains("Dependency Injection") || question.contains("@Component")) {
                    correctAnswer = "@Component is used for auto-scanning/class-level beans, @Bean is used in configuration classes for manual declaration (often third-party libraries).";
                    if (lowerAns.contains("inject") || lowerAns.contains("bean") || lowerAns.contains("configuration") || lowerAns.contains("scan")) {
                        rating = "Excellent";
                        suggestions = "Perfect distinction between class-level stereotyping and method-level bean registration.";
                        qScore = 95;
                    } else if (lowerAns.length() > 20) {
                        rating = "Good";
                        suggestions = "Describe how Spring handles class-path scanning vs configuration registration.";
                        qScore = 75;
                    }
                } else if (question.contains("Lazy Loading") || question.contains("N+1")) {
                    correctAnswer = "Lazy fetches related records on demand; Eager fetches them immediately. N+1 is fixed by using JOIN FETCH, Entity Graphs, or Query annotations.";
                    if (lowerAns.contains("join fetch") || lowerAns.contains("eager") || lowerAns.contains("lazy") || lowerAns.contains("query")) {
                        rating = "Excellent";
                        suggestions = "Great knowledge on FetchType tuning and preventing redundant N query loops using JPQL join fetch.";
                        qScore = 95;
                    } else if (lowerAns.length() > 20) {
                        rating = "Good";
                        suggestions = "Explain how you write JPQL queries to avoid N+1 issues.";
                        qScore = 80;
                    }
                } else {
                    // General response checks
                    if (lowerAns.length() > 100) {
                        rating = "Good";
                        qScore = 85;
                        suggestions = "Elaborate a bit more on practical implementations you did in your projects.";
                    } else if (lowerAns.length() > 30) {
                        rating = "Average";
                        qScore = 70;
                        suggestions = "The response is a bit short. Add technical vocabulary and concrete examples.";
                    } else {
                        rating = "Needs Improvement";
                        qScore = 40;
                        suggestions = "Answer is too brief. Provide a definition, structure, and real-world example.";
                    }
                }

                totalScore += qScore;

                Map<String, Object> fItem = new LinkedHashMap<>();
                fItem.put("question", question);
                fItem.put("answer", answer);
                fItem.put("rating", rating);
                fItem.put("suggestions", suggestions);
                fItem.put("correctAnswer", correctAnswer);
                feedbackList.add(fItem);
            }

            int finalScore = totalScore / Math.max(1, qaList.size());

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("score", finalScore);
            response.put("overallFeedback", "You demonstrated reasonable command of core tech stack. Focus on deep-diving into performance internals and design patterns.");
            response.put("questionsFeedback", feedbackList);

            return objectMapper.writeValueAsString(response);
        } catch (Exception e) {
            return "{\"score\":0, \"overallFeedback\":\"Error running mock parser\"}";
        }
    }
}
