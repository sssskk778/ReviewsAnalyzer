package com.aska.core.service;

import com.aska.core.dto.AvatarResponse;
import com.aska.core.dto.UserResponse;
import org.springframework.web.multipart.MultipartFile;

public interface IUserService {

    void ensureExists(String email, String name);

    UserResponse getByEmail(String email);

    UserResponse updateUsername(String email, String name);

    UserResponse updateAvatar(String email, MultipartFile file);

    UserResponse deleteAvatar(String email);

    AvatarResponse getAvatar(String email);
}
