import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const SERVER = API.replace(/\/api$/, "");
export const img = (p) => (p?.startsWith("/uploads") ? SERVER + p : p || "https://placehold.co/600x400?text=No+image");
export const CITIES = ["Bengaluru", "Hosur", "Mysuru", "Coorg", "Chennai", "Hyderabad", "Mumbai", "Delhi"];

const api = axios.create({ baseURL: API });
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("rr_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const errMsg = (e) =>
  e.response?.data?.message ||
  (e.request ? "Can't reach the server. Make sure the backend is running on port 5000." : "Something went wrong. Please try again.");
export default api;
