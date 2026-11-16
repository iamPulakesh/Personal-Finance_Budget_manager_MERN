// Sends the dashboard summary for the requested month.

import * as dashboardService from "../services/dashboardService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function get(req, res) {
  const dashboard = await dashboardService.getDashboard(req.user.id, req.validated.query.month);
  sendSuccess(res, dashboard);
}
