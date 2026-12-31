import api from "./client";

// Searched through our own server (it holds the GIPHY key).
export const gifsApi = {
  status: () => api.get("/gifs/status").then((r) => r.data),
  search: (q, offset = 0) => api.get("/gifs/search", { params: { q, offset } }).then((r) => r.data),
  trending: (offset = 0) => api.get("/gifs/trending", { params: { offset } }).then((r) => r.data),
};
