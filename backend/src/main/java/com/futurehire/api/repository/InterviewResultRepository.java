package com.futurehire.api.repository;

import com.futurehire.api.model.InterviewResult;
import com.futurehire.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InterviewResultRepository extends JpaRepository<InterviewResult, Long> {
    List<InterviewResult> findByUserOrderByDateDesc(User user);
    List<InterviewResult> findByUserIdOrderByDateDesc(Long userId);
}
