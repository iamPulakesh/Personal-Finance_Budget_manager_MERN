// API calls for the transaction list and for adding, editing and deleting.

import api from "./client.js";

export const listTransactions = (params) => api.get("/transactions", { params });

export const createTransaction = (payload) => api.post("/transactions", payload);

export const updateTransaction = (id, payload) => api.put(`/transactions/${id}`, payload);

export const deleteTransaction = (id) => api.delete(`/transactions/${id}`);
