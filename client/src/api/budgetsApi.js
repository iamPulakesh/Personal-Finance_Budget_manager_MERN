import api from "./client.js";

export const listBudgets = (month) => api.get("/budgets", { params: { month } });

export const saveBudget = (payload) => api.put("/budgets", payload);
