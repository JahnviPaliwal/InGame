import api from "./client";

export const postsApi = {
  list: (page = 1, pageSize = 10) => api.get("/posts", { params: { page, pageSize } }).then((r) => r.data),
  listByAuthor: (authorId, page = 1, pageSize = 10) =>
    api.get("/posts", { params: { authorId, page, pageSize } }).then((r) => r.data),
  create: (content, images) => api.post("/posts", { content, images }).then((r) => r.data),
  update: (id, data) => api.put(`/posts/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/posts/${id}`),
  togglePin: (id) => api.post(`/posts/${id}/pin`).then((r) => r.data),
  toggleLike: (id) => api.post(`/posts/${id}/like`).then((r) => r.data),
  // payload: { content, images, audio, parentId?, mentions? (user ids) }
  addComment: (id, payload) => api.post(`/posts/${id}/comments`, payload).then((r) => r.data),
  toggleCommentLike: (id, commentId) =>
    api.post(`/posts/${id}/comments/${commentId}/like`).then((r) => r.data),
};
