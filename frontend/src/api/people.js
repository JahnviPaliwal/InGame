import api from "./client";

export const peopleApi = {
  search: (params) => api.get("/people", { params }).then((r) => r.data),
  suggested: (limit = 3) => api.get("/people/suggested", { params: { limit } }).then((r) => r.data),
  // Name lookup for the @tag picker in comments.
  mentions: (q) => api.get("/people/mentions", { params: { q } }).then((r) => r.data),
};
