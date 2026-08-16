package com.futurehire.api.repository;

import com.futurehire.api.model.Job;
import com.futurehire.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByPostedBy(User postedBy);
    List<Job> findByPostedById(Long postedById);
}
