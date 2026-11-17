// API calls for the transaction list, its category summary, and adding, editing and deleting.

import api from "./client.js";

export const listTransactions = (params) => api.get("/transactions", { params });

// totals per category for everything matching the filters
export const getTransactionSummary = (params) => api.get("/transactions/summary", { params });

export const createTransaction = (payload) => api.post("/transactions", payload);

export const updateTransaction = (id, payload) => api.put(`/transactions/${id}`, payload);

export const deleteTransaction = (id) => api.delete(`/transactions/${id}`);
