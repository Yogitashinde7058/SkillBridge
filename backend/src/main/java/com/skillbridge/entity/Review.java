package com.skillbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, unique = true)
    public Long bookingId;

    @Column(nullable = false)
    public Long learnerId;

    @Column(nullable = false)
    public Long mentorId;

    @Column(nullable = false)
    public Long skillId;

    public int rating;

    @Column(length = 2000)
    public String feedback;

    public LocalDateTime createdAt = LocalDateTime.now();
}