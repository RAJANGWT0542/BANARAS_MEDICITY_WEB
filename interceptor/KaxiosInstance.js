import axios from "axios";

const KaxiosInstance = axios.create({
  // baseURL: "http://localhost:5112/api/",
  baseURL: "http://103.131.196.120/GWSKaizeApi/api/",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

KaxiosInstance.interceptors.request.use(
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
KaxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("kaizen_token");
    }
    return Promise.reject(error);
  }
);

export default KaxiosInstance;
