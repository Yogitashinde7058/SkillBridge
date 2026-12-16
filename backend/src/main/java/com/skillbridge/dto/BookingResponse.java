package com.skillbridge.dto;

import java.time.LocalDateTime;

public record BookingResponse(

    Long id,
    Long skillId,
    String skillTitle,
    Long learnerId,
    Long mentorId,
    int credits,
    LocalDateTime sessionDate,
    String status,
    LocalDateTime createdAt

) {}