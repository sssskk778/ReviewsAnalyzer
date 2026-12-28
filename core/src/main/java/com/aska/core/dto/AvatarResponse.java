package com.aska.core.dto;

import org.springframework.core.io.Resource;

public record AvatarResponse(
        Resource resource,
        String contentType
) {

}