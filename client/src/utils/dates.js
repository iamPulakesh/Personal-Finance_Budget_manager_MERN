// Date helpers: today's date, month math and display formatting.

import { LOCALE } from "./constants.js";

const DATE_LENGTH = "YYYY-MM-DD".length;
const MONTH_LENGTH = "YYYY-MM".length;

const pad = (number) => String(number).padStart(2, "0");

export function getToday() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const getCurrentMonth = () => getToday().slice(0, MONTH_LENGTH);

export function shiftMonth(month, delta) {
  const [year, monthNumber] = month.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, monthNumber - 1 + delta, 1));
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}`;
}

export function formatMonth(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString(LOCALE, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// stored at UTC midnight, so format in UTC to avoid showing the wrong day
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const toDateInputValue = (isoDate) => isoDate.slice(0, DATE_LENGTH);
