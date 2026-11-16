// API calls for listing, saving and deleting budgets.

import api from "./client.js";

export const listBudgets = (month) => api.get("/budgets", { params: { month } });

export const saveBudget = (payload) => api.put("/budgets", payload);

export const deleteBudget = (id) => api.delete(`/budgets/${id}`);
