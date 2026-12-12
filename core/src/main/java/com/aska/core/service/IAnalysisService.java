package com.aska.core.service;

import com.aska.core.dto.AnalysisDetailsResponse;
import com.aska.core.dto.AnalysisResponse;
import java.util.Optional;
import com.aska.core.enums.AnalysisStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

public interface IAnalysisService {

    AnalysisResponse createAnalysis(Long projectId, String email);

    Page<AnalysisResponse> listAnalysis(Long projectId, String email,AnalysisStatus status, Sort.Direction sortDirection, int page);

    AnalysisDetailsResponse detailsAnalysis(Long analysisId, String email);

    Optional<AnalysisResponse> lastAnalysis(Long projectId, String email);
}
