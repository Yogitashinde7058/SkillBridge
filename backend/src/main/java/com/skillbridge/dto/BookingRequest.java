package com.skillbridge.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Positive;

import java.time.LocalDateTime;

public record BookingRequest(

    @NotNull
    @Positive
    Long skillId,

    @NotNull
    @Future
    LocalDateTime sessionDate

) {}