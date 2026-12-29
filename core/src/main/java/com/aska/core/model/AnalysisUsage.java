package com.aska.core.model;

import com.aska.core.enums.AnalysisUsageStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
@Entity
@Getter @Setter
public class AnalysisUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long usageId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AnalysisUsageStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime finishedAt;

    @ManyToOne(fetch = FetchType.LAZY,optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "analysis_id", nullable = false, unique = true)
    private Long analysisId;

}
