import api from "./client";

export const peopleApi = {
  search: (params) => api.get("/people", { params }).then((r) => r.data),
  suggested: (limit = 3) => api.get("/people/suggested", { params: { limit } }).then((r) => r.data),
};
