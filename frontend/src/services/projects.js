import api from "./api";

export const projectService = {
  getAll: (tenantId) => api.get("/projects", { params: { tenantId } }),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data, tenantId, ownerId) =>
    api.post("/projects", data, { params: { tenantId, ownerId } }),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};