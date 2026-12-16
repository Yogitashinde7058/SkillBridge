package com.skillbridge.controller;

import com.skillbridge.repository.*;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository users;
    private final SkillRepository skills;
    private final BookingRepository bookings;
    private final ReviewRepository reviews;

    public AdminController(
        UserRepository users,
        SkillRepository skills,
        BookingRepository bookings,
        ReviewRepository reviews
    ) {
        this.users = users;
        this.skills = skills;
        this.bookings = bookings;
        this.reviews = reviews;
    }

    private void requireAdmin(Principal principal) {
        boolean admin = users.findByEmail(principal.getName())
            .map(u -> "ADMIN".equals(u.getRole()))
            .orElse(false);

        if (!admin) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Admin access required"
            );
        }
    }

    @GetMapping("/stats")
    public Map<String, Object> stats(Principal principal) {
        requireAdmin(principal);

        var allBookings = bookings.findAll();

        long completed = allBookings.stream()
            .filter(b -> b.getStatus().name().equals("COMPLETED"))
            .count();

        return Map.of(
            "users", users.count(),
            "skills", skills.count(),
            "bookings", bookings.count(),
            "reviews", reviews.count(),
            "completed", completed
        );
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users(Principal principal) {
        requireAdmin(principal);

        return users.findAll().stream()
            .map(u -> Map.<String, Object>of(
                "id", u.getId(),
                "name", u.getName(),
                "email", u.getEmail(),
                "role", u.getRole()
            )).toList();
    }
}