// Splits open reminders into overdue and still-upcoming, using the user's local today.

import { getDueDay } from "./dates.js";

export function splitOpenReminders(reminders, today) {
  const overdue = [];
  const upcoming = [];

  for (const reminder of reminders) {
    if (getDueDay(reminder.dueDate) < today) overdue.push(reminder);
    else upcoming.push(reminder);
  }

  return { overdue, upcoming };
}
