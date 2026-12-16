package com.skillbridge.dto;

public record CreditResponse(
    Long userId,
    int balance
) {}