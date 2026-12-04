// Mongoose model for a bill or expense the user wants to be reminded to pay.

import mongoose from "mongoose";
import { EXPENSE_CATEGORIES } from "../constants/categories.js";
import {
  REMINDER_REPEAT_VALUES,
  REMINDER_REPEATS,
  REMINDER_STATUS,
  REMINDER_STATUS_VALUES,
  REMINDER_TITLE_MAX_LENGTH,
} from "../constants/reminder.js";
import { DESCRIPTION_MAX_LENGTH, MIN_AMOUNT } from "../constants/validation.js";
import { baseSchemaOptions } from "./schemaOptions.js";

const reminderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: REMINDER_TITLE_MAX_LENGTH },
    amount: { type: Number, required: true, min: MIN_AMOUNT },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true },
    dueDate: { type: Date, required: true },
    // "HH:mm" in India time: when the Telegram message goes out on the due date
    notifyTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
      default: "09:00",
    },
    note: { type: String, trim: true, maxlength: DESCRIPTION_MAX_LENGTH, default: "" },
    repeats: { type: String, enum: REMINDER_REPEAT_VALUES, default: REMINDER_REPEATS.NONE },
    status: { type: String, enum: REMINDER_STATUS_VALUES, default: REMINDER_STATUS.PENDING },
    paidAt: { type: Date, default: null },
    // set once the Telegram message has been sent, so it is not sent again
    notifiedAt: { type: Date, default: null },
    // the message the bot sent, so a reply of "Paid" marks this reminder
    telegramMessageId: { type: Number, default: null },
  },
  baseSchemaOptions,
);

// open reminders by due date, and the paid history
reminderSchema.index({ user: 1, status: 1, dueDate: 1 });
// the Telegram job looks for pending reminders that have not been sent yet
reminderSchema.index({ status: 1, notifiedAt: 1, dueDate: 1 });
reminderSchema.index({ telegramMessageId: 1 }, { sparse: true });

export const Reminder = mongoose.model("Reminder", reminderSchema);
