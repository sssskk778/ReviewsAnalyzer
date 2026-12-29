package com.aska.core.controller;

import com.aska.core.dto.*;
import com.aska.core.service.IAnalysisUsageService;
import com.aska.core.service.IUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;

@Tag(name = "Пользователи", description = "Данные текущего пользователя")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {

    private final IUserService userService;

    @Operation(
            summary = "Текущий пользователь",
            description = "Возвращает данные пользователя, вошедшего в аккаунт"
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Данные пользователя получены"),
            @ApiResponse(
                    responseCode = "401",
                    description = "Требуется вход в аккаунт",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/me")
    public UserResponse me(Principal principal){
        return userService.getByEmail(principal.getName());
    }

    @PutMapping("/me")
    public UserResponse update(Principal principal, @Valid @RequestBody UserRequest request){
        return userService.updateUsername(principal.getName(), request.name());
    }

    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public UserResponse uploadAvatar(Principal principal, @RequestParam("file") MultipartFile file) {
        return userService.updateAvatar(principal.getName(), file);
    }

    @DeleteMapping("/me/avatar")
    public UserResponse deleteAvatar(Principal principal) {
        return userService.deleteAvatar(principal.getName());
    }

    @GetMapping("/me/avatar")
    public ResponseEntity<Resource> getAvatar(Principal principal) {
        AvatarResponse avatar = userService.getAvatar(principal.getName());
        if (avatar == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(avatar.contentType()))
                .body(avatar.resource());
    }
}