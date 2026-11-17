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
