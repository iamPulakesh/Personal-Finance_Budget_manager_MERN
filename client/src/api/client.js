// Shared axios instance: adds the token, unwraps responses and logs out on an expired session.

import axios from "axios";
import { tokenStore } from "./tokenStore.js";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? "/api/v1" });

let handleUnauthorized = () => {};

export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler;
}

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  // unwrap { success, message, data } so callers get just the data
  (response) => response.data.data,
  (error) => {
    const isSessionRejected = error.response?.status === 401 && tokenStore.get();
    if (isSessionRejected) handleUnauthorized();
    return Promise.reject(error);
  },
);

export default api;
