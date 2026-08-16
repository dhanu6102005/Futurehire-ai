package com.futurehire.api.service;

import com.futurehire.api.model.Job;
import com.futurehire.api.model.Profile;
import com.futurehire.api.model.User;
import com.futurehire.api.repository.JobRepository;
import com.futurehire.api.repository.ProfileRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final ProfileRepository profileRepository;

    public JobService(JobRepository jobRepository, ProfileRepository profileRepository) {
        this.jobRepository = jobRepository;
        this.profileRepository = profileRepository;
    }

    public Job postJob(User recruiter, Job jobData) {
        Job job = Job.builder()
                .title(jobData.getTitle())
                .company(jobData.getCompany())
                .description(jobData.getDescription())
                .skillsRequired(jobData.getSkillsRequired())
                .location(jobData.getLocation())
                .salary(jobData.getSalary())
                .createdAt(LocalDateTime.now())
                .postedBy(recruiter)
                .build();
        return jobRepository.save(job);
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public List<Job> getJobsByRecruiter(User recruiter) {
        return jobRepository.findByPostedBy(recruiter);
    }

    public List<Map<String, Object>> getRecommendations(User user) {
        Profile profile = profileRepository.findByUser(user).orElse(null);
        List<Job> allJobs = jobRepository.findAll();

        if (profile == null) {
            // No profile completed yet, return jobs with flat 50% match
            return allJobs.stream().map(job -> {
                Map<String, Object> rec = new HashMap<>();
                rec.put("job", job);
                rec.put("matchScore", 50);
                rec.put("matchingSkills", Collections.emptyList());
                rec.put("missingSkills", parseSkillsList(job.getSkillsRequired()));
                rec.put("reasons", Collections.singletonList("Complete your profile to get personalized scores"));
                rec.put("courseRecommendations", Collections.singletonList("Complete profile to see courses"));
                return rec;
            }).collect(Collectors.toList());
        }

        Set<String> userSkills = parseSkillsSet(profile.getSkills());
        List<Map<String, Object>> recommendations = new ArrayList<>();

        for (Job job : allJobs) {
            List<String> jobSkills = parseSkillsList(job.getSkillsRequired());
            List<String> matching = new ArrayList<>();
            List<String> missing = new ArrayList<>();

            for (String js : jobSkills) {
                if (userSkills.contains(js.toLowerCase())) {
                    matching.add(js);
                } else {
                    missing.add(js);
                }
            }

            int matchScore = 0;
            List<String> reasons = new ArrayList<>();
            List<String> courses = new ArrayList<>();

            if (!jobSkills.isEmpty()) {
                double skillMatchPercentage = ((double) matching.size() / jobSkills.size()) * 85;
                matchScore = (int) Math.round(skillMatchPercentage);
            } else {
                matchScore = 70; // default base if no skills are defined
            }

            // Role match bonus
            boolean roleMatches = false;
            if (profile.getPreferredJobRole() != null && !profile.getPreferredJobRole().isEmpty()) {
                String pref = profile.getPreferredJobRole().toLowerCase();
                String title = job.getTitle().toLowerCase();
                if (title.contains(pref) || pref.contains(title)) {
                    matchScore += 15;
                    roleMatches = true;
                }
            }

            // Capping score between 10 and 100
            if (matchScore > 100) matchScore = 100;
            if (matchScore < 10) matchScore = 10;

            // Generate Match Reasons
            for (String matchSkill : matching) {
                reasons.add("✓ " + matchSkill + " Skills");
            }
            if (roleMatches) {
                reasons.add("✓ Target job role match");
            }
            if (profile.getPreferredLocation() != null && job.getLocation() != null &&
                    job.getLocation().toLowerCase().contains(profile.getPreferredLocation().toLowerCase())) {
                reasons.add("✓ Preferred Location match");
            }
            if (matching.isEmpty()) {
                reasons.add("No overlapping skills matching this job description.");
            }

            // Generate Learning suggestions based on missing skills
            for (String miss : missing) {
                courses.add(miss + " Certification or Crash Course");
            }

            Map<String, Object> recommendationMap = new LinkedHashMap<>();
            recommendationMap.put("job", job);
            recommendationMap.put("matchScore", matchScore);
            recommendationMap.put("matchingSkills", matching);
            recommendationMap.put("missingSkills", missing);
            recommendationMap.put("reasons", reasons);
            recommendationMap.put("courseRecommendations", courses);

            recommendations.add(recommendationMap);
        }

        // Sort by match score descending
        recommendations.sort((a, b) -> Integer.compare((Integer) b.get("matchScore"), (Integer) a.get("matchScore")));

        return recommendations;
    }

    private Set<String> parseSkillsSet(String skillsCsv) {
        if (skillsCsv == null || skillsCsv.trim().isEmpty()) {
            return Collections.emptySet();
        }
        return Arrays.stream(skillsCsv.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
    }

    private List<String> parseSkillsList(String skillsCsv) {
        if (skillsCsv == null || skillsCsv.trim().isEmpty()) {
            return Collections.emptyList();
        }
        return Arrays.stream(skillsCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }
}
