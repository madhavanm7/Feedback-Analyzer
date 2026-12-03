import api from "./api";

export const dashboardService = {
  getStats: (tenantId) => api.get("/dashboard/stats", { params: { tenantId } }),
};