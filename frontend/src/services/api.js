import axios from "axios";
import { getToken } from "../utils/storage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8080/api",
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getSkills = () => api.get("/skills");

export const addSkill = (skill) =>
  api.post("/skills", skill);

export const deleteSkill = (id) =>
  api.delete(`/skills/${id}`);

export default api;
export const getMySkills = () => api.get("/skills/my");

export const updateSkill = (id, skill) =>
  api.put(`/skills/${id}`, skill);
