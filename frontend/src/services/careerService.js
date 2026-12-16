import axios from "axios";
import { getToken } from "../utils/storage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8080/api"
});

api.interceptors.request.use(config => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export async function loadCareer(module) {
  const response = await api.get(`/career/${module}`);
  return JSON.parse(response.data.data);
}

export async function saveCareer(module, data) {
  await api.put(`/career/${module}`, {
    data: JSON.stringify(data)
  });
}