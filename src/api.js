import axios from "axios";

const api = axios.create({
  // For local development, use the Vite proxy or connect directly to port 5000; in production, read from environment variables.
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api",
});

// Request interceptor: Automatically attaches `Authorization: Bearer <token>` to every outgoing request.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("wb_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
