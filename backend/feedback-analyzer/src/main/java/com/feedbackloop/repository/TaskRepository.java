package com.feedbackloop.repository;

import com.feedbackloop.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, String> {
    List<Task> findByProjectId(String projectId);
    List<Task> findByProjectIdAndStatus(String projectId, String status);
    List<Task> findByAssigneeId(String assigneeId);
    List<Task> findByProjectIdAndAssigneeId(String projectId, String assigneeId);
}
