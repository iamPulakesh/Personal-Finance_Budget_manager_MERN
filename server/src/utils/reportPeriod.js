// Works out the 7th-to-6th report periods and today's date in a given time zone.

import { REPORT_PERIOD_START_DAY } from "../constants/report.js";

// Date.UTC rolls over months and years for us, e.g. month -1 is last December
const toDay = (year, monthIndex, day) =>
  new Date(Date.UTC(year, monthIndex, day)).toISOString().slice(0, 10);

const parseDay = (day) => day.split("-").map(Number);

export function shiftDay(day, days) {
  const [year, month, date] = parseDay(day);
  return toDay(year, month - 1, date + days);
}

// today's date ("YYYY-MM-DD") and hour as a clock in that time zone shows them
export function getNowIn(timeZone, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

// the period a day falls in: 22 Nov -> 7 Nov to 6 Dec, 3 Nov -> 7 Oct to 6 Nov
export function getPeriodContaining(day) {
  const [year, month, date] = parseDay(day);
  const startMonthIndex = date >= REPORT_PERIOD_START_DAY ? month - 1 : month - 2;
  return {
    from: toDay(year, startMonthIndex, REPORT_PERIOD_START_DAY),
    to: toDay(year, startMonthIndex + 1, REPORT_PERIOD_START_DAY - 1),
  };
}

export function getPreviousPeriod({ from }) {
  return getPeriodContaining(shiftDay(from, -1));
}

// the most recent period that has fully ended before this day
export function getLastCompletedPeriod(day) {
  return getPreviousPeriod(getPeriodContaining(day));
}
