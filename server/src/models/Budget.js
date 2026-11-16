// Mongoose model for a monthly spending limit on one expense category.

import mongoose from "mongoose";
import { EXPENSE_CATEGORIES } from "../constants/categories.js";
import { MIN_AMOUNT, MONTH_PATTERN } from "../constants/validation.js";
import { baseSchemaOptions } from "./schemaOptions.js";

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true },
    month: { type: String, match: MONTH_PATTERN, required: true },
    limit: { type: Number, required: true, min: MIN_AMOUNT },
  },
  baseSchemaOptions,
);

// one budget per user, category and month
budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

export const Budget = mongoose.model("Budget", budgetSchema);
