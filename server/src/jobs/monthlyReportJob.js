// Checks every hour whether the monthly expense report is due and sends it when it is.

import { env } from "../config/env.js";
import { REPORT_CHECK_INTERVAL_MS } from "../constants/report.js";
import { sendMonthlyReportIfDue } from "../services/reportService.js";

let isChecking = false;

async function check() {
  // a slow check (big report, slow email service) must not overlap the next one
  if (isChecking) return;
  isChecking = true;
  try {
    await sendMonthlyReportIfDue();
  } catch (error) {
    console.error("Monthly report failed, will retry next hour:", error.message);
  } finally {
    isChecking = false;
  }
}

// an hourly check instead of one fixed time: if the server restarts at the wrong
// moment the report still goes out at the next check, and the log stops repeats
export function startMonthlyReportJob() {
  if (!env.REPORT_EMAIL) {
    console.info("Monthly report: off (REPORT_EMAIL is not set)");
    return;
  }
  console.info("Monthly report: on, sent on the 7th of every month");
  check();
  setInterval(check, REPORT_CHECK_INTERVAL_MS);
}
