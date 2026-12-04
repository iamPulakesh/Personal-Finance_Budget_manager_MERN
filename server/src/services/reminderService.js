// Reminder logic: list, create, update, delete, and mark a bill paid.

import { REPORT_TIME_ZONE } from "../constants/report.js";
import {
  PAID_REMINDER_LIST_LIMIT,
  REMINDER_REPEATS,
  REMINDER_STATUS,
} from "../constants/reminder.js";
import { TRANSACTION_TYPES } from "../constants/transactionTypes.js";
import { DESCRIPTION_MAX_LENGTH } from "../constants/validation.js";
import { Reminder } from "../models/Reminder.js";
import { Transaction } from "../models/Transaction.js";
import { ApiError } from "../utils/ApiError.js";
import { addUtcMonths, getDayStart, getEarliestDueInstant } from "../utils/dates.js";
import { getNowIn } from "../utils/reportPeriod.js";
import { createTransaction } from "./transactionService.js";

const NOT_FOUND_MESSAGE = "Reminder not found";

function toReminder({
  id,
  title,
  amount,
  category,
  dueDate,
  notifyTime,
  note,
  repeats,
  status,
  paidAt,
  notifiedAt,
}) {
  return {
    id,
    title,
    amount,
    category,
    dueDate,
    notifyTime: notifyTime || "09:00",
    note,
    repeats,
    status,
    paidAt,
    notifiedAt,
  };
}

// walk forward until the next due date is still today or later, so a late payment
// does not immediately create another overdue reminder
function nextOpenMonthlyDate(dueDate) {
  const earliest = getEarliestDueInstant().getTime();
  let next = addUtcMonths(dueDate, 1);

  for (let step = 0; step < 240 && next.getTime() < earliest; step += 1) {
    next = addUtcMonths(next, 1);
  }

  return next;
}

/** Pending reminders soonest first. Paid ones newest first, capped for the page. */
export async function listReminders(userId, status) {
  const isPaid = status === REMINDER_STATUS.PAID;
  const query = Reminder.find({ user: userId, status }).sort(
    isPaid ? { dueDate: -1, _id: -1 } : { dueDate: 1, _id: 1 },
  );

  if (isPaid) query.limit(PAID_REMINDER_LIST_LIMIT);

  const reminders = await query;
  return reminders.map(toReminder);
}

export async function createReminder(userId, data) {
  const reminder = await Reminder.create({ ...data, user: userId });
  return toReminder(reminder);
}

export async function updateReminder(userId, id, data) {
  const reminder = await Reminder.findOne({ _id: id, user: userId });

  if (!reminder) throw ApiError.notFound(NOT_FOUND_MESSAGE);
  if (reminder.status === REMINDER_STATUS.PAID) {
    throw ApiError.badRequest("Paid reminders can't be edited");
  }

  const scheduleChanged =
    reminder.dueDate.getTime() !== data.dueDate.getTime() ||
    (reminder.notifyTime || "09:00") !== data.notifyTime;

  reminder.set(data);
  // a new date or time should send again, even if the old slot already notified
  if (scheduleChanged) {
    reminder.notifiedAt = null;
    reminder.telegramMessageId = null;
  }
  await reminder.save();
  return toReminder(reminder);
}

export async function deleteReminder(userId, id) {
  const reminder = await Reminder.findOneAndDelete({ _id: id, user: userId });

  if (!reminder) throw ApiError.notFound(NOT_FOUND_MESSAGE);
}

function expenseDescription({ title, note }) {
  const text = note ? `${title}: ${note}` : title;
  return text.slice(0, DESCRIPTION_MAX_LENGTH);
}

/**
 * Marks the reminder paid and records the amount as an expense today (India time),
 * so the month's net balance comes down. A monthly bill also gets its next reminder.
 */
export async function payReminder(userId, id) {
  const reminder = await Reminder.findOne({ _id: id, user: userId });

  if (!reminder) throw ApiError.notFound(NOT_FOUND_MESSAGE);
  if (reminder.status === REMINDER_STATUS.PAID) {
    throw ApiError.badRequest("This reminder is already paid");
  }

  const transaction = await createTransaction(userId, {
    type: TRANSACTION_TYPES.EXPENSE,
    amount: reminder.amount,
    category: reminder.category,
    description: expenseDescription(reminder),
    date: getDayStart(getNowIn(REPORT_TIME_ZONE).day),
  });

  try {
    reminder.status = REMINDER_STATUS.PAID;
    reminder.paidAt = new Date();
    await reminder.save();
  } catch (error) {
    await Transaction.deleteOne({ _id: transaction.id, user: userId });
    throw error;
  }

  let nextReminder = null;
  if (reminder.repeats === REMINDER_REPEATS.MONTHLY) {
    const created = await Reminder.create({
      user: userId,
      title: reminder.title,
      amount: reminder.amount,
      category: reminder.category,
      note: reminder.note,
      repeats: reminder.repeats,
      notifyTime: reminder.notifyTime,
      dueDate: nextOpenMonthlyDate(reminder.dueDate),
    });
    nextReminder = toReminder(created);
  }

  return { reminder: toReminder(reminder), nextReminder };
}
