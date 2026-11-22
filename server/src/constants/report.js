// Monthly expense report settings: the period, when it is sent and how much it lists.

// a period runs from the 7th of one month to the 6th of the next
export const REPORT_PERIOD_START_DAY = 7;

// the report for the period that just ended goes out on the 7th, from 8 AM India time
export const REPORT_SEND_HOUR = 8;
export const REPORT_TIME_ZONE = "Asia/Kolkata";

// if the server was restarting at that moment, keep trying for a few more days
export const REPORT_CATCH_UP_DAYS = 3;
export const REPORT_CHECK_INTERVAL_MS = 60 * 60 * 1000;

export const REPORT_TOP_EXPENSES = 5;
export const REPORT_MAX_LISTED_EXPENSES = 500;

// the "Email report now" button can send at most this many per hour
export const REPORT_SEND_NOW_WINDOW_MS = 60 * 60 * 1000;
export const REPORT_SEND_NOW_MAX_REQUESTS = 5;
