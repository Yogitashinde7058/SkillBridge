package com.skillbridge.controller;

import com.skillbridge.repository.*;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final UserRepository users;
    private final BookingRepository bookings;
    private final ReviewRepository reviews;

    public NotificationController(
        UserRepository users,
        BookingRepository bookings,
        ReviewRepository reviews
    ) {
        this.users = users;
        this.bookings = bookings;
        this.reviews = reviews;
    }

    @GetMapping
    public List<Map<String, Object>> getNotifications(
        Principal principal
    ) {
        Long id = users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            )).getId();

        List<Map<String, Object>> result = new ArrayList<>();

        bookings.findByLearnerIdOrderByCreatedAtDesc(id)
            .forEach(b -> result.add(Map.of(
                "id", "learner-" + b.getId(),
                "title", "Booking Update",
                "message", "Your booking #" + b.getId()
                    + " is " + b.getStatus(),
                "type", "BOOKING"
            )));

        bookings.findByMentorIdOrderByCreatedAtDesc(id)
            .forEach(b -> result.add(Map.of(
                "id", "mentor-" + b.getId(),
                "title", "Mentor Request",
                "message", "Session request #" + b.getId()
                    + " is " + b.getStatus(),
                "type", "MENTOR"
            )));

        reviews.findByMentorId(id)
            .forEach(r -> result.add(Map.of(
                "id", "review-" + r.id,
                "title", "New Review",
                "message", "You received a "
                    + r.rating + " star rating",
                "type", "REVIEW"
            )));

        return result;
    }
}