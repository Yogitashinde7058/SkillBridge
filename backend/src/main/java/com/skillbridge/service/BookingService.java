package com.skillbridge.service;

import com.skillbridge.entity.*;
import com.skillbridge.repository.*;
import com.skillbridge.dto.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SkillRepository skillRepository;
    private final CreditService creditService;

    public BookingService(
        BookingRepository bookingRepository,
        SkillRepository skillRepository,
        CreditService creditService
    ) {
        this.bookingRepository = bookingRepository;
        this.skillRepository = skillRepository;
        this.creditService = creditService;
    }

    @Transactional
    public BookingResponse createBooking(
        BookingRequest request,
        String email
    ) {
        User learner = creditService.findUser(email);

        Skill skill = skillRepository.findById(request.skillId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Skill not found"
            ));

        if (skill.getOwnerId() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This skill has no registered mentor"
            );
        }

        if (learner.getId().equals(skill.getOwnerId())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "You cannot book your own skill"
            );
        }

        if (skill.getCredits() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid skill credits"
            );
        }

        if (!request.sessionDate().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Session date must be in the future"
            );
        }

        CreditResponse wallet = creditService.getBalance(email);

        if (wallet.balance() < skill.getCredits()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Insufficient credits"
            );
        }

        Booking booking = new Booking();

        booking.setSkillId(skill.getId());
        booking.setLearnerId(learner.getId());
        booking.setMentorId(skill.getOwnerId());
        booking.setCredits(skill.getCredits());
        booking.setSessionDate(request.sessionDate());
        booking.setStatus(BookingStatus.PENDING);

        return toResponse(bookingRepository.save(booking));
    }

    public List<BookingResponse> getMyBookings(String email) {

        User user = creditService.findUser(email);

        return bookingRepository
            .findByLearnerIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public List<BookingResponse> getMentorBookings(String email) {

        User user = creditService.findUser(email);

        return bookingRepository
            .findByMentorIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public BookingResponse updateStatus(
        Long id,
        BookingStatus status,
        String email
    ) {
        User user = creditService.findUser(email);

        Booking booking = bookingRepository.findLockedById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Booking not found"
            ));

        boolean isMentor =
            booking.getMentorId().equals(user.getId());

        boolean isLearner =
            booking.getLearnerId().equals(user.getId());

        if (status == BookingStatus.CANCELLED) {

            if (!isLearner) {
                throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the learner can cancel"
                );
            }

            if (booking.getStatus() != BookingStatus.PENDING) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending bookings can be cancelled"
                );
            }

        } else {

            if (!isMentor) {
                throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the mentor can update this booking"
                );
            }

            if (status == BookingStatus.ACCEPTED ||
                status == BookingStatus.REJECTED) {

                if (booking.getStatus() != BookingStatus.PENDING) {
                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Booking is not pending"
                    );
                }

            } else if (status == BookingStatus.COMPLETED) {

                if (booking.getStatus() != BookingStatus.ACCEPTED) {
                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Booking must be accepted first"
                    );
                }

                if (LocalDateTime.now().isBefore(booking.getSessionDate())) {
                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Session has not started yet"
                    );
                }

                creditService.transferCredits(
                    booking.getLearnerId(),
                    booking.getMentorId(),
                    booking.getId(),
                    booking.getCredits()
                );

            } else {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid booking status"
                );
            }
        }

        booking.setStatus(status);

        return toResponse(bookingRepository.save(booking));
    }

    private BookingResponse toResponse(Booking booking) {

        String title = skillRepository
            .findById(booking.getSkillId())
            .map(Skill::getTitle)
            .orElse("Unavailable Skill");

        return new BookingResponse(
            booking.getId(),
            booking.getSkillId(),
            title,
            booking.getLearnerId(),
            booking.getMentorId(),
            booking.getCredits(),
            booking.getSessionDate(),
            booking.getStatus().name(),
            booking.getCreatedAt()
        );
    }
}