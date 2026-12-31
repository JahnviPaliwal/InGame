import api from "./client";

export const authApi = {
  me: () => api.get("/auth/me").then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
  signup: (data) => api.post("/auth/signup", data).then((r) => r.data),
  logout: () => api.post("/auth/logout"),
};
