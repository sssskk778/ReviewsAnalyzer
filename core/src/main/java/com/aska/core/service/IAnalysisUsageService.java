package com.aska.core.service;

import com.aska.core.enums.AnalysisUsageStatus;
import com.aska.core.model.User;

public interface IAnalysisUsageService {

    void create(User user, Long analysisId);

    void finish(Long analysisId, AnalysisUsageStatus status);

    long getMonthlyAnalysisCount(User user);

    void checkLimit(User user);
}
