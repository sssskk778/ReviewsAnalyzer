package com.aska.core.repository;

import com.aska.core.enums.AnalysisUsageStatus;
import com.aska.core.model.AnalysisUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Optional;

@Repository
public interface AnalysisUsageRepository extends JpaRepository<AnalysisUsage, Long> {
    Optional<AnalysisUsage> findByAnalysisId(Long analysisId);

    long countByUserUserIdAndStatusInAndCreatedAtGreaterThanEqual(
            Long userId,
            Collection<AnalysisUsageStatus> statuses,
            LocalDateTime createdAt
    );
}
