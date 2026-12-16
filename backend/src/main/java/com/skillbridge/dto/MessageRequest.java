package com.skillbridge.dto;

import jakarta.validation.constraints.*;

public record MessageRequest(

    @NotNull
    @Positive
    Long receiverId,

    @NotBlank
    @Size(max = 2000)
    String content

) {}