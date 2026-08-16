package com.futurehire.api.service;

import com.futurehire.api.model.*;
import com.futurehire.api.repository.ApplicationRepository;
import com.futurehire.api.repository.JobRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final JobService jobService;

    public ApplicationService(ApplicationRepository applicationRepository, JobRepository jobRepository, JobService jobService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.jobService = jobService;
    }

    public Application applyForJob(User user, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        Optional<Application> existing = applicationRepository.findByJobIdAndUserId(jobId, user.getId());
        if (existing.isPresent()) {
            throw new RuntimeException("You have already applied for this job");
        }

        // Evaluate match score for candidate at point of application
        int score = 50;
        List<Map<String, Object>> recs = jobService.getRecommendations(user);
        for (Map<String, Object> rec : recs) {
            Job rJob = (Job) rec.get("job");
            if (rJob.getId().equals(jobId)) {
                score = (Integer) rec.get("matchScore");
                break;
            }
        }

        Application application = Application.builder()
                .job(job)
                .user(user)
                .status(ApplicationStatus.APPLIED)
                .matchScore(score)
                .appliedDate(LocalDateTime.now())
                .build();

        return applicationRepository.save(application);
    }

    public List<Application> getApplicationsByUser(User user) {
        return applicationRepository.findByUserId(user.getId());
    }

    public List<Application> getApplicationsByJob(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public Application updateStatus(Long appId, ApplicationStatus status) {
        Application application = applicationRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        application.setStatus(status);
        return applicationRepository.save(application);
    }
}
