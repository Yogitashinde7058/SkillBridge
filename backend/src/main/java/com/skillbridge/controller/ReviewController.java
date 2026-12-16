package com.skillbridge.controller;

import com.skillbridge.entity.*;
import com.skillbridge.repository.*;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewRepository reviews;
    private final BookingRepository bookings;
    private final UserRepository users;

    public ReviewController(
        ReviewRepository reviews,
        BookingRepository bookings,
        UserRepository users
    ) {
        this.reviews = reviews;
        this.bookings = bookings;
        this.users = users;
    }

    public record ReviewRequest(
        @NotNull @Positive Long bookingId,
        @Min(1) @Max(5) int rating,
        @NotBlank @Size(max = 2000) String feedback
    ) {}

    private Long userId(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            )).getId();
    }

    @PostMapping
    @Transactional
    public Review create(
        @Valid @RequestBody ReviewRequest request,
        Principal principal
    ) {
        Long learnerId = userId(principal);

        Booking booking = bookings
            .findLockedById(request.bookingId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Booking not found"
            ));

        if (!booking.getLearnerId().equals(learnerId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Access denied"
            );
        }

        if (!booking.getStatus().name().equals("COMPLETED")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Complete the session first"
            );
        }

        if (reviews.existsByBookingId(booking.getId())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Already reviewed"
            );
        }

        Review review = new Review();

        review.bookingId = booking.getId();
        review.learnerId = learnerId;
        review.mentorId = booking.getMentorId();
        review.skillId = booking.getSkillId();
        review.rating = request.rating();
        review.feedback = request.feedback().trim();

        return reviews.save(review);
    }

    @GetMapping("/given")
    public List<Review> given(Principal principal) {
        return reviews.findByLearnerId(userId(principal));
    }

    @GetMapping("/received")
    public List<Review> received(Principal principal) {
        return reviews.findByMentorId(userId(principal));
    }
}