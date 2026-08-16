package com.futurehire.api.repository;

import com.futurehire.api.model.Application;
import com.futurehire.api.model.Job;
import com.futurehire.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUser(User user);
    List<Application> findByUserId(Long userId);
    List<Application> findByJob(Job job);
    List<Application> findByJobId(Long jobId);
    Optional<Application> findByJobIdAndUserId(Long jobId, Long userId);
}
