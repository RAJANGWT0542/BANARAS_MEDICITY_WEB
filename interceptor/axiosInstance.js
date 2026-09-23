import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://103.217.247.236/HRMS_LIVE_APP/api",
  // baseURL: "http://192.168.1.39:5006/api",

  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});
export default axiosInstance;
