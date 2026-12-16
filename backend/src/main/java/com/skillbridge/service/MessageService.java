package com.skillbridge.service;

import com.skillbridge.entity.*;
import com.skillbridge.repository.*;
import com.skillbridge.dto.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public MessageService(
        MessageRepository messageRepository,
        UserRepository userRepository,
        BookingRepository bookingRepository
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }

    private User findUserById(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }

    private boolean validBooking(Booking booking) {
        return booking.getStatus() == BookingStatus.ACCEPTED
            || booking.getStatus() == BookingStatus.COMPLETED;
    }

    private Set<Long> getContactIds(Long userId) {

        Set<Long> contacts = new LinkedHashSet<>();

        bookingRepository
            .findByLearnerIdOrderByCreatedAtDesc(userId)
            .stream()
            .filter(this::validBooking)
            .forEach(booking ->
                contacts.add(booking.getMentorId())
            );

        bookingRepository
            .findByMentorIdOrderByCreatedAtDesc(userId)
            .stream()
            .filter(this::validBooking)
            .forEach(booking ->
                contacts.add(booking.getLearnerId())
            );

        return contacts;
    }

    private void checkPermission(Long sender, Long receiver) {

        if (sender.equals(receiver)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Cannot message yourself"
            );
        }

        if (!getContactIds(sender).contains(receiver)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "An accepted booking is required"
            );
        }
    }

    @Transactional
    public MessageResponse sendMessage(
        MessageRequest request,
        String email
    ) {
        User sender = findUser(email);
        User receiver = findUserById(request.receiverId());

        checkPermission(sender.getId(), receiver.getId());

        Message message = new Message();

        message.setSenderId(sender.getId());
        message.setReceiverId(receiver.getId());
        message.setContent(request.content().trim());

        Message saved = messageRepository.save(message);

        return toResponse(saved, sender.getName());
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> getConversation(
        Long receiverId,
        String email
    ) {
        User currentUser = findUser(email);
        User receiver = findUserById(receiverId);

        checkPermission(currentUser.getId(), receiverId);

        return messageRepository
            .findConversation(currentUser.getId(), receiverId)
            .stream()
            .map(message -> toResponse(
                message,
                message.getSenderId().equals(currentUser.getId())
                    ? currentUser.getName()
                    : receiver.getName()
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getContacts(String email) {

        User currentUser = findUser(email);

        List<Map<String, Object>> contacts = new ArrayList<>();

        for (Long id : getContactIds(currentUser.getId())) {

            userRepository.findById(id).ifPresent(user -> {

                Map<String, Object> contact = new LinkedHashMap<>();

                contact.put("id", user.getId());
                contact.put("name", user.getName());

                contacts.add(contact);
            });
        }

        return contacts;
    }

    private MessageResponse toResponse(
        Message message,
        String senderName
    ) {
        return new MessageResponse(
            message.getId(),
            message.getSenderId(),
            message.getReceiverId(),
            senderName,
            message.getContent(),
            message.getCreatedAt()
        );
    }
}