package com.aska.core.service.impl;

import com.aska.core.dto.ProjectRequest;
import com.aska.core.dto.ProjectResponse;
import com.aska.core.dto.ProjectUpdateRequest;
import com.aska.core.exception.BadRequestException;
import com.aska.core.exception.ConflictException;
import com.aska.core.exception.NotFoundException;
import com.aska.core.exception.UnauthorizedException;
import com.aska.core.enums.Marketplace;
import com.aska.core.model.Project;
import com.aska.core.model.User;
import com.aska.core.repository.ProjectRepository;
import com.aska.core.repository.UserRepository;
import com.aska.core.service.IProjectService;
import com.aska.core.util.TransactionUtils;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;

import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ProjectService implements IProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private static final Pattern WILDBERRIES_URL = Pattern.compile("^https?://(www\\.)?wildberries\\.ru/catalog/\\d+(/.*)?$");
    private final MeterRegistry meterRegistry;

    @Value("${pagination.page-size}")
    private int size;


    @Transactional(readOnly = true)
    @Override
    public Page<ProjectResponse> listProject(String email, Marketplace marketplace, Sort.Direction sortDirection, int page) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, "createdAt")
                .and(Sort.by(sortDirection, "projectId")));

        Page<Project> projects = projectRepository.findProjects(email, marketplace, pageable);

        if (projects.getTotalPages() > 0 && page >= projects.getTotalPages()) {
            throw new BadRequestException("Запрашиваемая страница не существует");
        }

        return projects.map(ProjectResponse::from);

    }

    @Transactional
    @Override
    public ProjectResponse createProject(ProjectRequest request, String email){
        String url = request.marketplaceUrl().trim();
        if(!WILDBERRIES_URL.matcher(url).matches()){
            throw new BadRequestException("Ожидаемый формат URL: https://www.wildberries.ru/catalog/<number>/detail.aspx");
        }
        if(projectRepository.existsByUserEmailAndMarketplaceUrl(email, url)){
            throw new ConflictException("Этот продукт уже есть в вашей коллекции");
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Пользователь не найден"));

        Project project = new Project();
        project.setUser(user);
        project.setMarketplaceUrl(url);
        project.setMarketplace(Marketplace.WILDBERRIES);
        project.setProductName(request.productName().trim());
        project.setImageUrl(isBlank(request.imageUrl()) ? null : request.imageUrl().trim());
        TransactionUtils.executeAfterCommit(() -> meterRegistry.counter("projects.created").increment());
        return ProjectResponse.from(projectRepository.save(project));
    }

    @Transactional(readOnly = true)
    @Override
    public ProjectResponse getProject(Long id, String email) {
        return ProjectResponse.from(getOwned(id, email));
    }


    @Transactional
    @Override
    public ProjectResponse updateProject(Long id, ProjectUpdateRequest request, String email) {
        Project existingProject = getOwned(id, email);
        existingProject.setProductName(request.productName().trim());
        existingProject.setImageUrl(isBlank(request.imageUrl()) ? null : request.imageUrl().trim());
        return ProjectResponse.from(projectRepository.save(existingProject));
    }
    @Transactional
    @Override
    public void deleteProject(Long id, String email){
        projectRepository.delete(getOwned(id,email));
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private Project getOwned(Long id, String email){
        return projectRepository.findByProjectIdAndUserEmail(id, email)
                .orElseThrow(() -> new NotFoundException("Продукт не найден"));
    }
}
