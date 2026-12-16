package com.skillbridge.dto;

import java.time.LocalDateTime;

public record MessageResponse(
    Long id,
    Long senderId,
    Long receiverId,
    String senderName,
    String content,
    LocalDateTime createdAt
) {}