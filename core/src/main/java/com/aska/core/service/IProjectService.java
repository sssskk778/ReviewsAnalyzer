package com.aska.core.service;

import com.aska.core.dto.ProjectRequest;
import com.aska.core.dto.ProjectResponse;
import com.aska.core.dto.ProjectUpdateRequest;


import com.aska.core.enums.Marketplace;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

public interface IProjectService {

    Page<ProjectResponse> listProject(String email, Marketplace marketplace, Sort.Direction sortDirection, int page);

    ProjectResponse createProject(ProjectRequest request, String email);

    ProjectResponse getProject(Long id, String email);

    ProjectResponse updateProject(Long id, ProjectUpdateRequest request, String email);

    void deleteProject(Long id, String email);

}
