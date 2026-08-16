package com.futurehire.api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.futurehire.api.model.Profile;
import com.futurehire.api.model.Resume;
import com.futurehire.api.model.User;
import com.futurehire.api.repository.ProfileRepository;
import com.futurehire.api.repository.ResumeRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final ResumeRepository resumeRepository;
    private final PdfExtractionService pdfExtractionService;
    private final AiService aiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ProfileService(ProfileRepository profileRepository, ResumeRepository resumeRepository,
                          PdfExtractionService pdfExtractionService, AiService aiService) {
        this.profileRepository = profileRepository;
        this.resumeRepository = resumeRepository;
        this.pdfExtractionService = pdfExtractionService;
        this.aiService = aiService;
    }

    public Profile getOrCreateProfile(User user) {
        return profileRepository.findByUser(user)
                .orElseGet(() -> profileRepository.save(
                        Profile.builder()
                                .user(user)
                                .skills("")
                                .education("")
                                .experience("")
                                .preferredJobRole("")
                                .preferredLocation("")
                                .expectedSalary("")
                                .build()
                ));
    }

    public Profile updateProfile(User user, Profile profileData) {
        Profile profile = getOrCreateProfile(user);
        profile.setEducation(profileData.getEducation());
        profile.setSkills(profileData.getSkills());
        profile.setExperience(profileData.getExperience());
        profile.setPreferredJobRole(profileData.getPreferredJobRole());
        profile.setPreferredLocation(profileData.getPreferredLocation());
        profile.setExpectedSalary(profileData.getExpectedSalary());
        return profileRepository.save(profile);
    }

    public Resume uploadAndAnalyzeResume(User user, MultipartFile file) throws IOException {
        String extractedText = pdfExtractionService.extractText(file);
        String aiResponseJson = aiService.analyzeResume(extractedText);

        int score = 70;
        String skillsList = "";
        try {
            Map<String, Object> map = objectMapper.readValue(aiResponseJson, Map.class);
            if (map.containsKey("resumeScore")) {
                score = ((Number) map.get("resumeScore")).intValue();
            }
            if (map.containsKey("skills")) {
                List<String> skills = (List<String>) map.get("skills");
                skillsList = String.join(", ", skills);
            }
        } catch (Exception e) {
            // parsing exception, use defaults
        }

        // Ensure directories exist
        String uploadsDir = "./uploads/";
        File dir = new File(uploadsDir).getAbsoluteFile();
        if (!dir.exists()) {
            dir.mkdirs();
        }
        String filePath = uploadsDir + System.currentTimeMillis() + "_" + file.getOriginalFilename();
        File dest = new File(filePath).getAbsoluteFile();
        file.transferTo(dest);

        // Create or update Resume entry
        Resume resume = resumeRepository.findByUser(user)
                .orElse(Resume.builder().user(user).build());

        resume.setFileName(file.getOriginalFilename());
        resume.setFilePath(filePath);
        resume.setUploadedAt(LocalDateTime.now());
        resume.setResumeScore(score);
        resume.setContentText(extractedText);
        resume.setFeedbackJson(aiResponseJson);

        resumeRepository.save(resume);

        // Synchronize fields to user's profile
        Profile profile = getOrCreateProfile(user);
        if (!skillsList.isEmpty()) {
            profile.setSkills(skillsList);
        }
        try {
            Map<String, Object> map = objectMapper.readValue(aiResponseJson, Map.class);
            if (map.containsKey("education") && (profile.getEducation() == null || profile.getEducation().isEmpty())) {
                profile.setEducation((String) map.get("education"));
            }
            if (map.containsKey("experience") && (profile.getExperience() == null || profile.getExperience().isEmpty())) {
                profile.setExperience((String) map.get("experience"));
            }
        } catch (Exception e) {
            // Ignore mapping exceptions
        }
        profileRepository.save(profile);

        return resume;
    }

    public Optional<Resume> getResume(User user) {
        return resumeRepository.findByUser(user);
    }
}
