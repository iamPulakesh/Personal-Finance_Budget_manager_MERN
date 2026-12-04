// API calls for listing, saving, paying and deleting bill reminders.

import api from "./client.js";

export const listReminders = (status) => api.get("/reminders", { params: { status } });

export const createReminder = (payload) => api.post("/reminders", payload);

export const updateReminder = (id, payload) => api.put(`/reminders/${id}`, payload);

export const payReminder = (id) => api.post(`/reminders/${id}/pay`);

export const deleteReminder = (id) => api.delete(`/reminders/${id}`);
