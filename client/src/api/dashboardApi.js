// API call for the monthly dashboard.

import api from "./client.js";

export const getDashboard = (month) => api.get("/dashboard", { params: { month } });
