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

export const getGivenReviews = async () =>
  (await api.get("/reviews/given")).data;

export const getReceivedReviews = async () =>
  (await api.get("/reviews/received")).data;

export const createReview = async data =>
  (await api.post("/reviews", data)).data;

export const getNotifications = async () =>
  (await api.get("/notifications")).data;

export const getAdminStats = async () =>
  (await api.get("/admin/stats")).data;

export const getAdminUsers = async () =>
  (await api.get("/admin/users")).data;