package com.aska.core.service.impl;

import com.aska.core.enums.AnalysisUsageStatus;
import com.aska.core.exception.ConflictException;
import com.aska.core.model.AnalysisUsage;
import com.aska.core.model.User;
import com.aska.core.repository.AnalysisUsageRepository;
import com.aska.core.service.IAnalysisUsageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalysisUsageService implements IAnalysisUsageService {

    private final AnalysisUsageRepository analysisUsageRepository;

    private static final List<AnalysisUsageStatus> COUNTED = List.of(
            AnalysisUsageStatus.COMPLETED, AnalysisUsageStatus.RECEIVED
    );

    @Transactional
    @Override
    public void create(User user, Long analysisId) {
        AnalysisUsage usage = new AnalysisUsage();
        usage.setUser(user);
        usage.setAnalysisId(analysisId);
        usage.setStatus(AnalysisUsageStatus.RECEIVED);
        usage.setCreatedAt(LocalDateTime.now());
        analysisUsageRepository.save(usage);
    }

    @Transactional
    @Override
    public void finish(Long analysisId, AnalysisUsageStatus status) {
        AnalysisUsage usage = analysisUsageRepository.findByAnalysisId(analysisId)
                .orElseThrow(() -> new IllegalStateException("Запись учёта анализа не найдена: " + analysisId));

        if (usage.getStatus() != AnalysisUsageStatus.RECEIVED){
            return;
        }
        usage.setStatus(status);
        usage.setFinishedAt(LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    @Override
    public long getMonthlyAnalysisCount(User user) {
        LocalDateTime now = LocalDateTime.now();
        long months = ChronoUnit.MONTHS.between(user.getCreatedAt(),now);
        LocalDateTime periodStart = user.getCreatedAt().plusMonths(months);

        if (!user.getCreatedAt().plusMonths(months + 1).isAfter(now)){
            periodStart = user.getCreatedAt().plusMonths(months + 1);
        }

        return analysisUsageRepository.countByUserUserIdAndStatusInAndCreatedAtGreaterThanEqual(
                user.getUserId(), COUNTED, periodStart
        );
    }

    @Transactional(readOnly = true)
    @Override
    public void checkLimit(User user) {
        if (getMonthlyAnalysisCount(user) >= user.getTier().getMonthlyAnalysisLimit()){
            throw new ConflictException("Превышен лимит анализов за месяц");
        }
    }
}
