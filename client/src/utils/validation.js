// Form validation on the client, mirroring the server's rules.

import { VALIDATION } from "./constants.js";
import { getToday } from "./dates.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NOTIFY_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const hasMoneyPrecision = (value) => Math.round(value * 100) / 100 === value;

// validators return { field: message }; an empty object means valid

function validateAmount(value, label) {
  const amount = Number(value);
  if (value === "" || Number.isNaN(amount)) return `${label} is required`;
  if (amount < VALIDATION.MIN_AMOUNT) return `${label} must be greater than zero`;
  if (amount > VALIDATION.MAX_AMOUNT) return `${label} is too large`;
  if (!hasMoneyPrecision(amount)) return `${label} can have at most 2 decimal places`;
  return undefined;
}

const withoutEmpty = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export function validateLogin({ email, password }) {
  return withoutEmpty({
    email: EMAIL_PATTERN.test(email.trim()) ? undefined : "Enter a valid email address",
    password: password ? undefined : "Password is required",
  });
}

export function validateRegister({ name, email, password }) {
  let passwordError;
  if (password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
    passwordError = `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`;
  } else if (password.length > VALIDATION.PASSWORD_MAX_LENGTH) {
    passwordError = `Password must be at most ${VALIDATION.PASSWORD_MAX_LENGTH} characters`;
  }

  let nameError;
  const trimmedName = name.trim();
  if (!trimmedName) nameError = "Name is required";
  else if (trimmedName.length > VALIDATION.NAME_MAX_LENGTH) {
    nameError = `Name must be at most ${VALIDATION.NAME_MAX_LENGTH} characters`;
  } else if (!VALIDATION.NAME_PATTERN.test(trimmedName)) {
    nameError = "Name can only contain letters and spaces";
  }

  return withoutEmpty({
    name: nameError,
    email: EMAIL_PATTERN.test(email.trim()) ? undefined : "Enter a valid email address",
    password: passwordError,
  });
}

export function validateTransaction({ type, amount, category, description, date }) {
  let dateError;
  if (!date) dateError = "Date is required";
  else if (date > getToday()) dateError = "Date cannot be in the future";

  return withoutEmpty({
    type: type ? undefined : "Choose a type",
    amount: validateAmount(amount, "Amount"),
    category: category ? undefined : "Choose a category",
    description:
      description.length > VALIDATION.DESCRIPTION_MAX_LENGTH
        ? `Description must be at most ${VALIDATION.DESCRIPTION_MAX_LENGTH} characters`
        : undefined,
    date: dateError,
  });
}

export function validateBudget({ category, limit }) {
  return withoutEmpty({
    category: category ? undefined : "Choose a category",
    limit: validateAmount(limit, "Budget limit"),
  });
}

// originalDueDate lets an overdue reminder keep its date; any other past date is rejected
export function validateReminder(
  { title, amount, category, dueDate, notifyTime, note },
  originalDueDate,
) {
  const originalDay = originalDueDate ? originalDueDate.slice(0, 10) : "";
  const trimmedTitle = title.trim();
  let titleError;
  if (!trimmedTitle) titleError = "Bill name is required";
  else if (trimmedTitle.length > VALIDATION.REMINDER_TITLE_MAX_LENGTH) {
    titleError = `Bill name must be at most ${VALIDATION.REMINDER_TITLE_MAX_LENGTH} characters`;
  }

  let dueError;
  if (!dueDate) dueError = "Due date is required";
  else if (dueDate < getToday() && dueDate !== originalDay) {
    dueError = "Due date cannot be in the past";
  }

  return withoutEmpty({
    title: titleError,
    amount: validateAmount(amount, "Amount"),
    category: category ? undefined : "Choose a category",
    dueDate: dueError,
    notifyTime: NOTIFY_TIME_PATTERN.test((notifyTime || "").slice(0, 5))
      ? undefined
      : "Choose a notification time",
    note:
      note.length > VALIDATION.DESCRIPTION_MAX_LENGTH
        ? `Note must be at most ${VALIDATION.DESCRIPTION_MAX_LENGTH} characters`
        : undefined,
  });
}
