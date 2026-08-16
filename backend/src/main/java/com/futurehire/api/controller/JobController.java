package com.futurehire.api.controller;

import com.futurehire.api.model.*;
import com.futurehire.api.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;
    private final ApplicationService applicationService;
    private final UserService userService;

    public JobController(JobService jobService, ApplicationService applicationService, UserService userService) {
        this.jobService = jobService;
        this.applicationService = applicationService;
        this.userService = userService;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Logged in user not found"));
    }

    @PostMapping
    public ResponseEntity<?> postJob(@RequestBody Job jobData) {
        User recruiter = getCurrentUser();
        if (recruiter.getRole() != UserRole.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can post jobs");
        }
        return ResponseEntity.ok(jobService.postJob(recruiter, jobData));
    }

    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs() {
        return ResponseEntity.ok(jobService.getAllJobs());
    }

    @GetMapping("/my-jobs")
    public ResponseEntity<?> getMyJobs() {
        User recruiter = getCurrentUser();
        if (recruiter.getRole() != UserRole.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can access posted jobs");
        }
        return ResponseEntity.ok(jobService.getJobsByRecruiter(recruiter));
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<Map<String, Object>>> getRecommendations() {
        User user = getCurrentUser();
        return ResponseEntity.ok(jobService.getRecommendations(user));
    }

    @GetMapping("/applications/{jobId}")
    public ResponseEntity<?> getApplicationsByJob(@PathVariable Long jobId) {
        User recruiter = getCurrentUser();
        if (recruiter.getRole() != UserRole.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can view applications");
        }
        return ResponseEntity.ok(applicationService.getApplicationsByJob(jobId));
    }

    @PutMapping("/applications/{appId}/status")
    public ResponseEntity<?> updateApplicationStatus(@PathVariable Long appId, @RequestParam("status") String status) {
        User recruiter = getCurrentUser();
        if (recruiter.getRole() != UserRole.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can edit application status");
        }
        try {
            ApplicationStatus statusEnum = ApplicationStatus.valueOf(status.toUpperCase());
            return ResponseEntity.ok(applicationService.updateStatus(appId, statusEnum));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid status value");
        }
    }
}
