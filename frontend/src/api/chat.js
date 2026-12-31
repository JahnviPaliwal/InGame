import api from "./client";

export const chatApi = {
  list: () => api.get("/chats").then((r) => r.data),
  getById: (id) => api.get(`/chats/${id}`).then((r) => r.data),
  start: (userId) => api.post("/chats/start", { userId }).then((r) => r.data),
  // payload: a string (text), or one of { sticker: { sheet, index } } | { audio: url } | { gif: { url, title } } | { image: url }
  sendMessage: (id, payload) =>
    api.post(`/chats/${id}/messages`, typeof payload === "string" ? { content: payload } : payload).then((r) => r.data),

  accept: (id) => api.post(`/chats/${id}/accept`).then((r) => r.data),
  decline: (id) => api.post(`/chats/${id}/decline`),
  remove: (id) => api.delete(`/chats/${id}`),
  clear: (id) => api.post(`/chats/${id}/clear`).then((r) => r.data),

  createGroup: (name, memberIds) => api.post("/chats/group", { name, memberIds }).then((r) => r.data),
  togglePin: (id) => api.post(`/chats/${id}/pin`).then((r) => r.data),
  leaveGroup: (id) => api.post(`/chats/${id}/leave`),
};
