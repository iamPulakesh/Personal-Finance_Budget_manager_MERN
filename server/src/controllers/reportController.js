// Sends the current period's expense report to the owner's email on request.

import * as reportService from "../services/reportService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function sendNow(req, res) {
  const result = await reportService.sendReportNow(req.user.id);
  sendSuccess(res, result, { message: "Report sent" });
}
