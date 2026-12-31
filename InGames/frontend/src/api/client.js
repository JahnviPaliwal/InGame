import axios from "axios";

// In dev, Vite proxies /api to the backend (see vite.config.js).
const api = axios.create({ baseURL: "/api" });

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Session ended: let AuthGate show the login screen.
    if (err?.response?.status === 401 && !err.config.url.startsWith("/auth/")) window.dispatchEvent(new Event("logged-out"));
    return Promise.reject(new Error(err?.response?.data?.message || err.message));
  }
);

export default api;
