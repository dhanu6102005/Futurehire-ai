package com.futurehire.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String fileName;

    private String filePath;

    private LocalDateTime uploadedAt;

    private int resumeScore;

    @Lob
    @Column(length = 100000)
    private String contentText;

    @Lob
    @Column(length = 100000)
    private String feedbackJson;
}
