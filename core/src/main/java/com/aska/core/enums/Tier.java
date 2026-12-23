package com.aska.core.enums;

import lombok.Getter;

@Getter
public enum Tier {
    FREE(20),
    PRO(50),
    VIP(100);

    private final int monthlyAnalysisLimit;

    Tier(int monthlyAnalysisLimit) {
        this.monthlyAnalysisLimit = monthlyAnalysisLimit;
    }
}