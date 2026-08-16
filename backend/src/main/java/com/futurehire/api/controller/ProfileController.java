package com.futurehire.api.controller;

import com.futurehire.api.model.Profile;
import com.futurehire.api.model.Resume;
import com.futurehire.api.model.User;
import com.futurehire.api.service.ProfileService;
import com.futurehire.api.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;
    private final UserService userService;

    public ProfileController(ProfileService profileService, UserService userService) {
        this.profileService = profileService;
        this.userService = userService;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current authenticated user context not found"));
    }

    @GetMapping
    public ResponseEntity<Profile> getProfile() {
        User user = getCurrentUser();
        return ResponseEntity.ok(profileService.getOrCreateProfile(user));
    }

    @PutMapping
    public ResponseEntity<Profile> updateProfile(@RequestBody Profile profileData) {
        User user = getCurrentUser();
        return ResponseEntity.ok(profileService.updateProfile(user, profileData));
    }

    @PostMapping("/resume/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty, please select a valid file");
        }
        try {
            User user = getCurrentUser();
            Resume resume = profileService.uploadAndAnalyzeResume(user, file);
            return ResponseEntity.ok(resume);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Resume processing failure: " + e.getMessage());
        }
    }

    @GetMapping("/resume")
    public ResponseEntity<?> getResume() {
        User user = getCurrentUser();
        return profileService.getResume(user)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
