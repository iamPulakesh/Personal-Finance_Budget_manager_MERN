// API call that emails the expense report straight away (owner account only).

import api from "./client.js";

export const sendReportNow = () => api.post("/reports/send-now");
