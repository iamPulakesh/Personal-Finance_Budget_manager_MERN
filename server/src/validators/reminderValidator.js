// Zod schemas for creating, updating, paying, deleting and listing reminders.

import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../constants/categories.js";
import {
  REMINDER_REPEAT_VALUES,
  REMINDER_STATUS,
  REMINDER_TITLE_MAX_LENGTH,
} from "../constants/reminder.js";
import { DESCRIPTION_MAX_LENGTH } from "../constants/validation.js";
import { getDayStart, getEarliestDueInstant } from "../utils/dates.js";
import { createMoneySchema, idParamsSchema } from "./common.js";

// stored at UTC midnight so the calendar day does not shift in another timezone
const calendarDaySchema = z
  .union([z.iso.date(), z.iso.datetime()], { error: "Due date must be a valid date" })
  .transform((value) => getDayStart(value.slice(0, 10)));

const upcomingDueDateSchema = calendarDaySchema.refine(
  (date) => date.getTime() >= getEarliestDueInstant().getTime(),
  { error: "Due date cannot be in the past" },
);

const reminderFields = {
  title: z
    .string()
    .trim()
    .min(1, "Bill name is required")
    .max(
      REMINDER_TITLE_MAX_LENGTH,
      `Bill name must be at most ${REMINDER_TITLE_MAX_LENGTH} characters`,
    ),
  amount: createMoneySchema("Amount"),
  category: z.enum(EXPENSE_CATEGORIES, { error: "Choose an expense category" }),
  note: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `Note must be at most ${DESCRIPTION_MAX_LENGTH} characters`)
    .default(""),
  repeats: z.enum(REMINDER_REPEAT_VALUES).default("none"),
  // some browsers send HH:mm:ss; only the hour and minute are kept
  notifyTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Notification time must be HH:mm")
    .transform((value) => value.slice(0, 5)),
};

export const listRemindersSchema = z.object({
  query: z.object({
    status: z
      .enum([REMINDER_STATUS.PENDING, REMINDER_STATUS.PAID])
      .default(REMINDER_STATUS.PENDING),
  }),
});

export const createReminderSchema = z.object({
  body: z.object({ ...reminderFields, dueDate: upcomingDueDateSchema }),
});

// updates may keep an overdue date; new reminders cannot be created in the past
export const updateReminderSchema = z.object({
  params: idParamsSchema,
  body: z.object({ ...reminderFields, dueDate: calendarDaySchema }),
});

export const reminderIdSchema = z.object({ params: idParamsSchema });
