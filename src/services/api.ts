import axios from "axios";
import { storage } from "./storage";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:5000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getItem("bhaskar_token");

  if (token) {
    config.headers.Authorization = token;
  }

  return config;
});
