import api from "./client";

export const profileApi = {
  getOwn: () => api.get("/profile").then((r) => r.data),
  getById: (id) => api.get(`/profile/${id}`).then((r) => r.data),
  update: (data) => api.put("/profile", data).then((r) => r.data),
  toggleFollow: (id) => api.post(`/profile/${id}/follow`).then((r) => r.data),
  toggleBlock: (id) => api.post(`/profile/${id}/block`).then((r) => r.data),
  getFollowers: (id, params) => api.get(`/profile/${id}/followers`, { params }).then((r) => r.data),
  getFollowing: (id, params) => api.get(`/profile/${id}/following`, { params }).then((r) => r.data),
  getNetworkGraph: (id) => api.get(`/profile/${id}/graph`).then((r) => r.data),
  getBlocked: () => api.get("/profile/blocked").then((r) => r.data),
  deleteAccount: () => api.delete("/profile"),

  addGame: (data) => api.post("/profile/games", data).then((r) => r.data),
  deleteGame: (id) => api.delete(`/profile/games/${id}`),

  addCompetition: (data) => api.post("/profile/competitions", data).then((r) => r.data),
  deleteCompetition: (id) => api.delete(`/profile/competitions/${id}`),

  addAchievement: (data) => api.post("/profile/achievements", data).then((r) => r.data),
  deleteAchievement: (id) => api.delete(`/profile/achievements/${id}`),

  addSkill: (name) => api.post("/profile/skills", { name }).then((r) => r.data),
  removeSkill: (name) => api.delete(`/profile/skills/${encodeURIComponent(name)}`).then((r) => r.data),

  addProject: (data) => api.post("/profile/projects", data).then((r) => r.data),
  deleteProject: (id) => api.delete(`/profile/projects/${id}`),

  addCertification: (data) => api.post("/profile/certifications", data).then((r) => r.data),
  deleteCertification: (id) => api.delete(`/profile/certifications/${id}`),

  addLanguage: (data) => api.post("/profile/languages", data).then((r) => r.data),
  deleteLanguage: (id) => api.delete(`/profile/languages/${id}`),
};
