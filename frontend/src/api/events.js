import api from "./client";

export const eventsApi = {
  // params: { kind: "live"|"scheduled", scope: "all"|"hosted"|"joined", q, level, language, page, pageSize }
  list: (params) => api.get("/events", { params }).then((r) => r.data),
  getById: (id) => api.get(`/events/${id}`).then((r) => r.data),
  create: (data) => api.post("/events", data).then((r) => r.data),
  remove: (id) => api.delete(`/events/${id}`),

  // "Apply" — a join request with an optional message to the host
  apply: (id, message) => api.post(`/events/${id}/requests`, { message }).then((r) => r.data),
  withdraw: (id) => api.delete(`/events/${id}/requests/mine`),

  // Host only
  invite: (id, userId) => api.post(`/events/${id}/invite`, { userId }).then((r) => r.data),
  requests: (id) => api.get(`/events/${id}/requests`).then((r) => r.data),
  approve: (id, requestId) => api.post(`/events/${id}/requests/${requestId}/approve`).then((r) => r.data),
  decline: (id, requestId) => api.post(`/events/${id}/requests/${requestId}/decline`).then((r) => r.data),
};
