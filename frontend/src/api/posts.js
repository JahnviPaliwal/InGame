import api from "./client";

export const postsApi = {
  list: (page = 1, pageSize = 10) => api.get("/posts", { params: { page, pageSize } }).then((r) => r.data),
  listByAuthor: (authorId, page = 1, pageSize = 10) =>
    api.get("/posts", { params: { authorId, page, pageSize } }).then((r) => r.data),
  create: (content, images) => api.post("/posts", { content, images }).then((r) => r.data),
  update: (id, data) => api.put(`/posts/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/posts/${id}`),
  toggleLike: (id) => api.post(`/posts/${id}/like`).then((r) => r.data),
  addComment: (id, content, images) =>
    api.post(`/posts/${id}/comments`, { content, images }).then((r) => r.data),
};
