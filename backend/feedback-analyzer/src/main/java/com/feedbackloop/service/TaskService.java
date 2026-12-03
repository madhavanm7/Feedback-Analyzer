package com.feedbackloop.service;

import com.feedbackloop.dto.request.TaskRequest;
import com.feedbackloop.dto.response.TaskDto;
import com.feedbackloop.entity.Project;
import com.feedbackloop.entity.Task;
import com.feedbackloop.entity.TaskAssignee;
import com.feedbackloop.entity.User;
import com.feedbackloop.repository.ProjectRepository;
import com.feedbackloop.repository.TaskRepository;
import com.feedbackloop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;

    public List<TaskDto> getTasksByProject(String projectId) {
        List<Task> tasks = taskRepository.findByProjectId(projectId);
        return tasks.stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<TaskDto> getTasksByAssignee(String assigneeId) {
        List<Task> tasks = taskRepository.findByAssigneeId(assigneeId);
        return tasks.stream().map(this::toDto).collect(Collectors.toList());
    }

    public TaskDto getTaskById(String taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        return toDto(task);
    }

    @Transactional
    public TaskDto createTask(TaskRequest request, String projectId, String reporterId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        User reporter = userRepository.findById(reporterId)
                .orElseThrow(() -> new RuntimeException("Reporter not found"));

        Task task = new Task();
        task.setProject(project);
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus() != null ? request.getStatus() : "todo");
        task.setPriority(request.getPriority() != null ? request.getPriority() : "medium");
        task.setReporter(reporter);
        task.setPosition(0);
        task = taskRepository.save(task);

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            task.setAssignee(assignee);
            TaskAssignee taskAssignee = new TaskAssignee();
            taskAssignee.setTask(task);
            taskAssignee.setUser(assignee);
            task.getTaskAssignees().add(taskAssignee);
            task = taskRepository.save(task);
        }

        return toDto(task);
    }

    @Transactional
    public TaskDto updateTask(String taskId, TaskRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());

        task = taskRepository.save(task);
        return toDto(task);
    }

    @Transactional
    public void deleteTask(String taskId) {
        if (!taskRepository.existsById(taskId)) {
            throw new RuntimeException("Task not found");
        }
        taskRepository.deleteById(taskId);
    }

    private TaskDto toDto(Task task) {
        TaskDto dto = new TaskDto();
        dto.setId(task.getId());
        dto.setProjectId(task.getProject().getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setStatus(task.getStatus());
        dto.setPriority(task.getPriority());
        dto.setAssigneeId(task.getAssignee() != null ? task.getAssignee().getId() : null);
        dto.setAssigneeName(task.getAssignee() != null ? task.getAssignee().getFullName() : null);
        dto.setReporterId(task.getReporter().getId());
        dto.setReporterName(task.getReporter().getFullName());
        dto.setDueDate(task.getDueDate());
        dto.setPosition(task.getPosition());
        dto.setCreatedAt(task.getCreatedAt());
        dto.setUpdatedAt(task.getUpdatedAt());
        return dto;
    }
}
