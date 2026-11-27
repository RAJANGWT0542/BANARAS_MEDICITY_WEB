import axios from "axios";

const axiosInstance = axios.create({
  // baseURL: "http://103.217.247.236/HRMS_LIVE_APP/api/",
  // baseURL: "https://gws-saas01.dgn360.com/hrmsapi/api/",
  // baseURL: "https://gws-saas01.dgn360.com/HRMS_RD/api/",
  // baseURL: "http://10.248.105.20:5006/api/",
  // baseURL: "http://0.0.0.0:5006/api/",

  //cloud live database
  // baseURL: "https://gws-saas01.dgn360.com/HRMS_SUDHA/api/",
  baseURL: "http://gwt-cs5.gravitywebtechnologies.com/HRMS.banaras_Medicity_api/api/",
  headers: {
    "Content-Type": "application/json",
    accept: "*/*",
  },
  timeout: 30000,
});

//  Request interceptor — attach token automatically
axiosInstance.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; 
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🔹 Response interceptor — handle 401 globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized — token invalid or expired");
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      // window.location.href = "/login"; // optional redirect
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
  
