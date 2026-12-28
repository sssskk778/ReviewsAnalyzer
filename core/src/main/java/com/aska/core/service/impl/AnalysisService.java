package com.aska.core.service.impl;

import com.aska.core.dto.AnalysisDetailsResponse;
import com.aska.core.dto.AnalysisResponse;
import com.aska.core.dto.AnalysisTaskMessage;
import com.aska.core.enums.AnalysisStatus;
import com.aska.core.events.DashboardUpdate;
import com.aska.core.exception.BadRequestException;
import com.aska.core.exception.ConflictException;
import com.aska.core.exception.NotFoundException;
import com.aska.core.model.Analysis;
import com.aska.core.model.Project;
import com.aska.core.model.User;
import com.aska.core.repository.AnalysisRepository;
import com.aska.core.repository.ProjectRepository;
import com.aska.core.repository.UserRepository;
import com.aska.core.service.IAnalysisService;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalysisService implements IAnalysisService {

    private final ProjectRepository projectRepository;
    private final AnalysisRepository analysisRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final RabbitTemplate rabbitTemplate;
    private final ApplicationEventPublisher events;
    private final MeterRegistry meterRegistry;

    @Value("${app.rabbit.exchange}")
    private String exchange;

    @Value("${app.rabbit.task-routing-key}")
    private String taskRoutingKey;

    @Value("${pagination.page-size}")
    private int size;


    private static final List<AnalysisStatus> ACTIVE = List.of(AnalysisStatus.PENDING, AnalysisStatus.PROCESSING);

    @Transactional
    @Override
    public Long createAnalysis(Long projectId, String email) {
        Project project = getOwnedProject(projectId, email);

        if(analysisRepository.existsByProjectProjectIdAndStatusIn(projectId, ACTIVE)){
            throw new ConflictException("Анализ этого продукта уже выполняется");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Пользователь не найден"));

        long currentPeriodCount = userService.getMonthlyAnalysisCount(user);
        int limit = user.getTier().getMonthlyAnalysisLimit();

        if (currentPeriodCount >= limit) {
            throw new ConflictException("Превышен лимит анализов за месяц: " + user.getTier().getMonthlyAnalysisLimit());
        }

        Analysis analysis = new Analysis();
        analysis.setProject(project);
        analysis.setStatus(AnalysisStatus.PENDING);
        analysis.setCreatedAt(LocalDateTime.now());
        int nextNumber = analysisRepository.findMaxNumberByProjectProjectId(projectId).orElse(0) + 1;
        analysis.setNumber(nextNumber);
        analysisRepository.save(analysis);
        events.publishEvent(DashboardUpdate.analysis(email, projectId, analysis.getAnalysisId()));

        AnalysisTaskMessage analysisTaskMessage = new AnalysisTaskMessage(analysis.getAnalysisId(),projectId, project.getMarketplaceUrl());
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                meterRegistry.counter("analyses.created").increment();
                rabbitTemplate.convertAndSend(exchange,taskRoutingKey, analysisTaskMessage);
            }
        });

        return analysis.getAnalysisId();
    }

    @Transactional(readOnly = true)
    @Override
    public Page<AnalysisResponse> listAnalysis(Long projectId, String email, AnalysisStatus status, Sort.Direction sortDirection, int page){
        getOwnedProject(projectId, email);
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, "createdAt")
                .and(Sort.by(sortDirection, "analysisId")));

        Page<Analysis> analyses = analysisRepository.findHistory(projectId, email, status, pageable);

        if (analyses.getTotalPages() > 0 && page >= analyses.getTotalPages()) {
            throw new BadRequestException("Запрашиваемая страница не существует");
        }

        return analyses.map(AnalysisResponse::from);
    }

    @Transactional(readOnly = true)
    @Override
    public AnalysisDetailsResponse detailsAnalysis(Long analysisId, String email){
        Analysis analysis = analysisRepository.findByAnalysisIdAndProjectUserEmail(analysisId, email)
                .orElseThrow(() -> new NotFoundException("Анализ этого продукта не найден"));
        return AnalysisDetailsResponse.from(analysis);
    }

    private Project getOwnedProject(Long projectId, String email) {
        return projectRepository.findByProjectIdAndUserEmail(projectId, email)
                .orElseThrow(() -> new NotFoundException("Продукт не найден"));
    }
}
