package com.feedbackloop.service;

import com.feedbackloop.dto.request.ProjectRequest;
import com.feedbackloop.dto.response.ProjectDto;
import com.feedbackloop.entity.Project;
import com.feedbackloop.entity.Tenant;
import com.feedbackloop.entity.User;
import com.feedbackloop.repository.ProjectRepository;
import com.feedbackloop.repository.TenantRepository;
import com.feedbackloop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private UserRepository userRepository;

    public List<ProjectDto> getProjectsByTenant(String tenantId) {
        List<Project> projects = projectRepository.findByTenantId(tenantId);
        return projects.stream().map(this::toDto).collect(Collectors.toList());
    }

    public ProjectDto getProjectById(String projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        return toDto(project);
    }

    @Transactional
    public ProjectDto createProject(ProjectRequest request, String tenantId, String ownerId) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        Project project = new Project();
        project.setTenant(tenant);
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus() != null ? request.getStatus() : "active");
        project.setOwner(owner);
        project = projectRepository.save(project);

        return toDto(project);
    }

    @Transactional
    public ProjectDto updateProject(String projectId, ProjectRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (request.getName() != null) project.setName(request.getName());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getStatus() != null) project.setStatus(request.getStatus());

        project = projectRepository.save(project);
        return toDto(project);
    }

    @Transactional
    public void deleteProject(String projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new RuntimeException("Project not found");
        }
        projectRepository.deleteById(projectId);
    }

    private ProjectDto toDto(Project project) {
        ProjectDto dto = new ProjectDto();
        dto.setId(project.getId());
        dto.setTenantId(project.getTenant().getId());
        dto.setName(project.getName());
        dto.setDescription(project.getDescription());
        dto.setStatus(project.getStatus());
        dto.setOwnerId(project.getOwner().getId());
        dto.setOwnerName(project.getOwner().getFullName());
        dto.setDueDate(project.getDueDate());
        dto.setCreatedAt(project.getCreatedAt());
        dto.setUpdatedAt(project.getUpdatedAt());
        dto.setTaskCount(project.getTasks() != null ? project.getTasks().size() : 0);
        return dto;
    }
}
