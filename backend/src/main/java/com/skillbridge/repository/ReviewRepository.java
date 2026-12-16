package com.skillbridge.repository;

import com.skillbridge.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByBookingId(Long bookingId);

    List<Review> findByMentorId(Long mentorId);

    List<Review> findByLearnerId(Long learnerId);

    List<Review> findBySkillId(Long skillId);
}