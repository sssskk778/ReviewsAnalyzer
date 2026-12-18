package com.aska.core.events;

public record DashboardUpdate(String email, Long projectId, Long analysisId) {

    public static DashboardUpdate analysis(String email, Long projectId, Long analysisId) {
        return new DashboardUpdate(email, projectId, analysisId);
    }

    public static DashboardUpdate notifications(String email) {
        return new DashboardUpdate(email, null, null);
    }
}
