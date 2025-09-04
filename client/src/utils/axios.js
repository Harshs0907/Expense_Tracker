import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // backend ka base URL
});

// Token automatically add karne ke liye
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
