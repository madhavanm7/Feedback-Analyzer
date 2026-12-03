package com.feedbackloop.controller;

import com.feedbackloop.service.ProjectService;
import com.feedbackloop.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    @Autowired
    private ProjectService projectService;

    @Autowired
    private TaskService taskService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(
            @RequestParam String tenantId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProjects", projectService.getProjectsByTenant(tenantId).size());
        stats.put("totalTasks", 0); // Placeholder - would query task repository
        stats.put("todoTasks", 0);
        stats.put("inProgressTasks", 0);
        stats.put("doneTasks", 0);
        stats.put("overdueTasks", 0);
        return ResponseEntity.ok(stats);
    }
}
