// Reminder statuses, repeat choices and the limits used by bills due on a future date.

export const REMINDER_STATUS = Object.freeze({
  PENDING: "pending",
  PAID: "paid",
});

export const REMINDER_STATUS_VALUES = Object.freeze(Object.values(REMINDER_STATUS));

export const REMINDER_REPEATS = Object.freeze({
  NONE: "none",
  MONTHLY: "monthly",
});

export const REMINDER_REPEAT_VALUES = Object.freeze(Object.values(REMINDER_REPEATS));

export const REMINDER_TITLE_MAX_LENGTH = 80;

// paid history shown on the reminders page; older rows stay in the database
export const PAID_REMINDER_LIST_LIMIT = 100;
