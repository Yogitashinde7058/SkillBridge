package com.skillbridge.controller;

import com.skillbridge.dto.*;
import com.skillbridge.entity.BookingStatus;
import com.skillbridge.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService service;

    public BookingController(BookingService service) {
        this.service = service;
    }

    @PostMapping
    public BookingResponse createBooking(
        @Valid @RequestBody BookingRequest request,
        Principal principal
    ) {
        return service.createBooking(
            request,
            principal.getName()
        );
    }

    @GetMapping("/my")
    public List<BookingResponse> myBookings(
        Principal principal
    ) {
        return service.getMyBookings(principal.getName());
    }

    @GetMapping("/mentor")
    public List<BookingResponse> mentorBookings(
        Principal principal
    ) {
        return service.getMentorBookings(principal.getName());
    }

    @PatchMapping("/{id}/status")
    public BookingResponse updateStatus(
        @PathVariable Long id,
        @RequestParam BookingStatus status,
        Principal principal
    ) {
        return service.updateStatus(
            id,
            status,
            principal.getName()
        );
    }
}