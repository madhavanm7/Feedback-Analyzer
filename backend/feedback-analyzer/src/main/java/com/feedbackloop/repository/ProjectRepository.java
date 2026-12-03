package com.feedbackloop.repository;

import com.feedbackloop.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, String> {
    List<Project> findByTenantId(String tenantId);
    List<Project> findByTenantIdAndStatus(String tenantId, String status);
}
