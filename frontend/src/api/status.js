import api from "./client";

export const statusApi = {
  create: (payload) => api.post("/status", payload).then((r) => r.data),
  getFeed: () => api.get("/status/feed").then((r) => r.data),
  getForUser: (userId) => api.get(`/status/user/${userId}`).then((r) => r.data),
  remove: (id) => api.delete(`/status/${id}`),
};
