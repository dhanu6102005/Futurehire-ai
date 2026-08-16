package com.futurehire.api.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Profile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String education;
    
    @Column(length = 2000)
    private String skills; // Comma-separated list of skills

    private String experience;

    private String preferredJobRole;

    private String preferredLocation;

    private String expectedSalary;
}
