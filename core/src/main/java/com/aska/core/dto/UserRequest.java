package com.aska.core.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserRequest(
        @NotBlank(message = "Имя обязательно")
        @Size(max = 255, message = "Имя должно содержать не более 255 символов")
        String name
) {
}