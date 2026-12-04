// Loads unpaid reminders once for every logged-in page and exposes a reload after changes.

import { useCallback, useEffect } from "react";
import { listReminders } from "../api/remindersApi.js";
import { useFetch } from "../hooks/useFetch.js";
import { REMINDER_STATUS } from "../utils/constants.js";
import { getDueDay, getToday } from "../utils/dates.js";
import { RemindersContext } from "./RemindersContext.js";

export function RemindersProvider({ children }) {
  const fetchOpenReminders = useCallback(() => listReminders(REMINDER_STATUS.PENDING), []);
  const { data, loading, error, reload } = useFetch(fetchOpenReminders);
  const reminders = data?.reminders ?? [];
  const today = getToday();
  const overdueCount = reminders.filter((reminder) => getDueDay(reminder.dueDate) < today).length;

  // a bill marked paid from Telegram should disappear when this tab is opened again
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") reload();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [reload]);

  return (
    <RemindersContext.Provider
      value={{ reminders, overdueCount, hasData: data !== null, loading, error, reload }}
    >
      {children}
    </RemindersContext.Provider>
  );
}
