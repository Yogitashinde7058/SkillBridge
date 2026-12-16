import axios from "axios";
import { getToken } from "../utils/storage";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8080/api";

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const createBooking = async (bookingData) => {
  const response = await api.post(
    "/bookings",
    bookingData
  );

  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get("/bookings/my");
  return response.data;
};

export const getMentorBookings = async () => {
  const response = await api.get("/bookings/mentor");
  return response.data;
};

export const updateBookingStatus = async (id, status) => {
  const response = await api.patch(
    `/bookings/${id}/status`,
    null,
    {
      params: { status }
    }
  );

  return response.data;
};