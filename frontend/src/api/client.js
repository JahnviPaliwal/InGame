import axios from "axios";

// In dev, Vite proxies /api to the backend (see vite.config.js).
const api = axios.create({ baseURL: "/api" });

api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(new Error(err?.response?.data?.message || err.message))
);

export default api;
