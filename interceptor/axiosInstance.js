
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://103.217.247.236/HRMS_LIVE_APP/api",
  // baseURL: "http://localhost:5006/api",
  // baseURL: "http://localhost:5112/api/",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("kaizen_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Response interceptor to handle 401 (unauthorized)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("kaizen_token");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
