// Date helpers: today's date, month math and date formatting.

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

// stored at UTC midnight, so format in UTC to avoid showing the wrong day
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// set one end of a { from, to } range; if the other end would be on the wrong side, it moves too
export function withRangeStart({ to }, from) {
  return { from, to: from && to && to < from ? from : to };
}

export function withRangeEnd({ from }, to) {
  return { from: to && from && from > to ? to : from, to };
}

export const toDateInputValue = (isoDate) => isoDate.slice(0, DATE_LENGTH);

export const getDueDay = (isoDate) => isoDate.slice(0, DATE_LENGTH);

const DAY_MS = 86_400_000;

// whole days from today until the due date; negative when the bill is overdue
export function getDaysUntil(isoDate, today = getToday()) {
  const [year, month, day] = today.split("-").map(Number);
  const [dueYear, dueMonth, dueDay] = getDueDay(isoDate).split("-").map(Number);
  const from = Date.UTC(year, month - 1, day);
  const to = Date.UTC(dueYear, dueMonth - 1, dueDay);
  return Math.round((to - from) / DAY_MS);
}

// "HH:mm" from a time input, shown in the same 12-hour clock as the rest of the app
export function formatTime(hhmm) {
  const [hour, minute] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(2020, 0, 1, hour, minute)).toLocaleTimeString(LOCALE, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export function formatDueLabel(isoDate, today = getToday()) {
  const days = getDaysUntil(isoDate, today);
  if (days < -1) return `${Math.abs(days)} days overdue`;
  if (days === -1) return "1 day overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}
