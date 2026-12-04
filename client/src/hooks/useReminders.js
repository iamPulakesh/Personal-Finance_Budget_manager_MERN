// The open reminders loaded for the logged-in app, plus how many are overdue.

import { useContext } from "react";
import { RemindersContext } from "../context/RemindersContext.js";

export function useReminders() {
  const value = useContext(RemindersContext);

  if (!value) throw new Error("useReminders must be used within RemindersProvider");

  return value;
}
