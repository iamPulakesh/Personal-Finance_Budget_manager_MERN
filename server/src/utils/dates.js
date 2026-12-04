// Turns months and days into the UTC date ranges used in queries.

// "YYYY-MM" -> [start, end) in UTC, matching how dates are stored
export function getMonthRange(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  return {
    start: new Date(Date.UTC(year, monthNumber - 1, 1)),
    end: new Date(Date.UTC(year, monthNumber, 1)),
  };
}

// "YYYY-MM-DD" -> midnight UTC at the start of that day
export function getDayStart(day) {
  const [year, monthNumber, dayNumber] = day.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, dayNumber));
}

// "YYYY-MM-DD" -> midnight UTC at the start of the next day
export function getNextDayStart(day) {
  const [year, monthNumber, dayNumber] = day.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, dayNumber + 1));
}

// The earliest due date we still treat as "today": timezones behind UTC are on the previous UTC day.
export function getEarliestDueInstant(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
}

// Same calendar day next month. 31 Jan becomes 28 or 29 Feb, not 2 or 3 Mar.
export function addUtcMonths(date, months) {
  const year = date.getUTCFullYear();
  const monthIndex = date.getUTCMonth();
  const day = date.getUTCDate();
  const lastDay = new Date(Date.UTC(year, monthIndex + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, monthIndex + months, Math.min(day, lastDay)));
}
