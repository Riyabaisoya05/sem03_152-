import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("studentos_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const path = window.location.pathname;
      const isAuthRoute = error.config?.url?.includes("/auth/login") || error.config?.url?.includes("/auth/register");
      if (!isAuthRoute && path !== "/login" && path !== "/register") {
        localStorage.removeItem("studentos_token");
        localStorage.removeItem("studentos_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (error?.response?.status === 502 || error?.response?.status === 504) {
    return "Cannot connect to the StudentOS backend server (port 5000). Please make sure the backend is running and connected to MongoDB Atlas.";
  }
  return error?.response?.data?.message || error?.message || fallback;
};

export default api;
