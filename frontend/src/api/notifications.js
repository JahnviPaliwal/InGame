import api from "./client";

export const notificationsApi = {
  list: (limit = 30) => api.get("/notifications", { params: { limit } }).then((r) => r.data),
  unreadCount: () => api.get("/notifications/unread-count").then((r) => r.data.unreadCount),
  markRead: (id) => api.post(`/notifications/${id}/read`),
  markAllRead: () => api.post("/notifications/read-all"),
};
