// API calls for register, login and the current user.

import api from "./client.js";

export const register = (payload) => api.post("/auth/register", payload);

export const login = (payload) => api.post("/auth/login", payload);

export const getProfile = () => api.get("/auth/me");
