package com.skillbridge.controller;

import com.skillbridge.dto.*;
import com.skillbridge.service.MessageService;
import com.skillbridge.repository.UserRepository;

import jakarta.validation.Valid;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;
    private final UserRepository userRepository;

    public MessageController(
        MessageService messageService,
        SimpMessagingTemplate messagingTemplate,
        UserRepository userRepository
    ) {
        this.messageService = messageService;
        this.messagingTemplate = messagingTemplate;
        this.userRepository = userRepository;
    }

    @PostMapping
    public MessageResponse sendMessage(
        @Valid @RequestBody MessageRequest request,
        Principal principal
    ) {
        MessageResponse response =
            messageService.sendMessage(
                request,
                principal.getName()
            );

        userRepository.findById(response.receiverId())
            .ifPresent(receiver ->
                messagingTemplate.convertAndSendToUser(
                    receiver.getEmail(),
                    "/queue/messages",
                    response
                )
            );

        messagingTemplate.convertAndSendToUser(
            principal.getName(),
            "/queue/messages",
            response
        );

        return response;
    }

    @GetMapping("/conversation/{userId}")
    public List<MessageResponse> getConversation(
        @PathVariable Long userId,
        Principal principal
    ) {
        return messageService.getConversation(
            userId,
            principal.getName()
        );
    }

    @GetMapping("/contacts")
    public List<Map<String, Object>> getContacts(
        Principal principal
    ) {
        return messageService.getContacts(
            principal.getName()
        );
    }
}