package com.futurehire.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "interview_results")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String role;

    private LocalDateTime date;

    private int score;

    @Lob
    @Column(length = 100000)
    private String feedbackJson;
}
