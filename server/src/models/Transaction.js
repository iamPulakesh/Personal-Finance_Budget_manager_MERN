// Mongoose model for a single income or expense entry.

import mongoose from "mongoose";
import { ALL_CATEGORIES } from "../constants/categories.js";
import { TRANSACTION_TYPE_VALUES } from "../constants/transactionTypes.js";
import { DESCRIPTION_MAX_LENGTH, MIN_AMOUNT } from "../constants/validation.js";
import { baseSchemaOptions } from "./schemaOptions.js";

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: TRANSACTION_TYPE_VALUES, required: true },
    amount: { type: Number, required: true, min: MIN_AMOUNT },
    category: { type: String, enum: ALL_CATEGORIES, required: true },
    description: { type: String, trim: true, maxlength: DESCRIPTION_MAX_LENGTH, default: "" },
    date: { type: Date, required: true },
  },
  baseSchemaOptions,
);

// user's transactions by date: list, month filter and dashboard
transactionSchema.index({ user: 1, date: -1 });

export const Transaction = mongoose.model("Transaction", transactionSchema);
