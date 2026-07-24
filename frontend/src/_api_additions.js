// ========================================================
// أضف داخل frontend/src/services/api.js (قبل export default)
// ========================================================
export const governanceService = {
  dashboard: () => api.get("/governance/dashboard"),
  auditLogs: (params) => api.get("/governance/audit-logs", { params }),
  escrow: (params) => api.get("/governance/escrow", { params }),
  users: (params) => api.get("/governance/users", { params }),
  toggleUser: (id) => api.put(`/governance/users/${id}/toggle`),
  changeRole: (id, data) => api.put(`/governance/users/${id}/role`, data),
  verifications: (params) => api.get("/governance/verifications", { params }),
  decideVerification: (id, data) => api.put(`/governance/verifications/${id}`, data),
  reports: (range) => api.get("/governance/reports", { params: { range } }),
  payoutBatch: (method) => api.post("/governance/payout-batch", { method }),
  exportReport: (type) => api.get("/governance/export", { params: { type }, responseType: "blob" }),
  reorderCategories: (updates) => api.put("/governance/categories/reorder", { updates }),
  settle: (data) => api.post("/governance/settle", data),
  settings: () => api.get("/governance/settings"),
  updateSettings: (data) => api.put("/governance/settings", data),
  categories: () => api.get("/governance/categories"),
  createCategory: (data) => api.post("/governance/categories", data),
  updateCategory: (id, data) => api.put(`/governance/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/governance/categories/${id}`),
  zones: () => api.get("/governance/zones"),
  upsertZone: (id, data) => api.put(`/governance/zones/${id || ""}`, data),
  deleteZone: (id) => api.delete(`/governance/zones/${id}`),
};
