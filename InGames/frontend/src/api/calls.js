import api from "./client";

export const callsApi = {
  getStatus: (conversationId) => api.get(`/calls/${conversationId}`).then((r) => r.data),
  join: (conversationId) => api.post(`/calls/${conversationId}/join`).then((r) => r.data),
  leave: (conversationId) => api.post(`/calls/${conversationId}/leave`),
  sendSignal: (conversationId, { to, type, payload }) =>
    api.post(`/calls/${conversationId}/signals`, { to, type, payload }),
  pollSignals: (conversationId) => api.get(`/calls/${conversationId}/signals`).then((r) => r.data),
};
