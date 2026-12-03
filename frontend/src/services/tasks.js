import api from "./api";

export const taskService = {
  getByProject: (projectId) => api.get("/tasks", { params: { projectId } }),
  getByAssignee: (assigneeId) => api.get("/tasks/me", { params: { assigneeId } }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data, projectId, reporterId) =>
    api.post("/tasks", data, { params: { projectId, reporterId } }),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};