package com.aska.core.service.impl;

import com.aska.core.dto.AvatarResponse;
import com.aska.core.dto.UserResponse;
import com.aska.core.enums.AnalysisStatus;
import com.aska.core.exception.UnauthorizedException;
import com.aska.core.model.User;
import com.aska.core.repository.AnalysisRepository;
import com.aska.core.repository.UserRepository;
import com.aska.core.service.AvatarStorageService;
import com.aska.core.service.IUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService implements IUserService {

    private final UserRepository userRepository;
    private final AnalysisRepository analysisRepository;
    private final AvatarStorageService avatarStorageService;


    @Transactional
    @Override
    public void ensureExists(String email, String name){
        String normalisedEmail = normalize(email);
        if(userRepository.existsByEmail(normalisedEmail)){
            return;
        }
        User user = new User();
        user.setEmail(normalisedEmail);
        user.setName(name);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    @Override
    public User getByEmail(String email) {
        return withMonthlyAnalysisCount(getUser(email));
    }

    @Transactional
    @Override
    public UserResponse updateUsername(String email, String name) {
        User user = getUser(email);
        user.setName(name.trim());
        return UserResponse.from(withMonthlyAnalysisCount(user));
    }

    @Transactional
    @Override
    public UserResponse updateAvatar(String email, MultipartFile file) {
        User user = getUser(email);
        String oldAvatar = user.getAvatarUrl();
        String newAvatar = avatarStorageService.save(file);
        user.setAvatarUrl(newAvatar);

        if (oldAvatar != null){
            avatarStorageService.delete(oldAvatar);
        }

        return UserResponse.from(withMonthlyAnalysisCount(user));
    }

    @Transactional
    @Override
    public UserResponse deleteAvatar(String email) {
        User user = getUser(email);
        cleanUpAvatarAfterTransaction(user.getAvatarUrl(),null);
        user.setAvatarUrl(null);
        return UserResponse.from(withMonthlyAnalysisCount(user));
    }

    @Transactional(readOnly = true)
    @Override
    public AvatarResponse getAvatar(String email) {
        String filename =getUser(email).getAvatarUrl();
        if (filename == null){
            return null;
        }
        String contentType = filename.toLowerCase(Locale.ROOT).endsWith(".png") ? "image/png" : "image/jpeg";
        return new AvatarResponse(new ByteArrayResource(avatarStorageService.read(filename)), contentType);
    }


    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public long getMonthlyAnalysisCount(User user) {

        LocalDateTime now = LocalDateTime.now();
        long months = ChronoUnit.MONTHS.between(user.getCreatedAt(), now);
        LocalDateTime periodStart = user.getCreatedAt().plusMonths(months);
        return analysisRepository.countByProjectUserEmailAndStatusNotAndCreatedAtGreaterThanEqual(
                user.getEmail(), AnalysisStatus.FAILED, periodStart);
    }

    private User getUser(String email){
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Пользователь не найден"));
    }

    private User withMonthlyAnalysisCount(User user) {
        user.setMonthlyAnalysisCount(getMonthlyAnalysisCount(user));
        return user;
    }

    private void cleanUpAvatarAfterTransaction(String oldAvatar, String newAvatar) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_COMMITTED) {
                    deleteAvatarFile(oldAvatar);
                } else if (status == STATUS_ROLLED_BACK) {
                    deleteAvatarFile(newAvatar);
                }
            }
        });
    }

    private void deleteAvatarFile(String filename) {
        try {
            avatarStorageService.delete(filename);
        } catch (RuntimeException ex) {
            log.warn("Не удалось очистить файл аватара {}", filename, ex);
        }
    }
}


