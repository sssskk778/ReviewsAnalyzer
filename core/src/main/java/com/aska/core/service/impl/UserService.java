package com.aska.core.service.impl;

import com.aska.core.enums.AnalysisStatus;
import com.aska.core.exception.UnauthorizedException;
import com.aska.core.model.User;
import com.aska.core.repository.AnalysisRepository;
import com.aska.core.repository.UserRepository;
import com.aska.core.service.IUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService implements IUserService {

    private final UserRepository userRepository;
    private final AnalysisRepository analysisRepository;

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
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Пользователь не найден"));

        long count = getMonthlyAnalysisCount(user);
        user.setMonthlyAnalysisCount(count);
        return user;
    }


    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public long getMonthlyAnalysisCount(User user) {

        LocalDateTime now = LocalDateTime.now();
        long months = ChronoUnit.MONTHS.between(user.getCreatedAt(), now);
        LocalDateTime periodStart = user.getCreatedAt().plusMonths(months);
        return analysisRepository.countByProjectUserEmailAndStatusNotAndCreatedAtGreaterThanEqual(user.getEmail(), AnalysisStatus.FAILED, periodStart);
    }
}


