// Budget logic: create or update, delete, and work out how much of each budget is used.

import {
  BUDGET_EXCEEDED_PERCENT,
  BUDGET_STATUS,
  BUDGET_WARNING_PERCENT,
} from "../constants/budget.js";
import { Budget } from "../models/Budget.js";
import { ApiError } from "../utils/ApiError.js";
import { roundMoney } from "../utils/money.js";
import { getExpenseTotalsByCategory } from "./transactionService.js";

function getStatus(percentUsed) {
  if (percentUsed >= BUDGET_EXCEEDED_PERCENT) return BUDGET_STATUS.EXCEEDED;
  if (percentUsed >= BUDGET_WARNING_PERCENT) return BUDGET_STATUS.WARNING;
  return BUDGET_STATUS.OK;
}

function toProgress({ id, category, month, limit }, spent) {
  const percentUsed = roundMoney((spent / limit) * 100);
  return { id, category, month, limit, spent, percentUsed, status: getStatus(percentUsed) };
}

/** Creates the budget, or updates its limit if it exists. */
export function upsertBudget(userId, { category, month, limit }) {
  return Budget.findOneAndUpdate(
    { user: userId, category, month },
    { $set: { limit } },
    { returnDocument: "after", upsert: true, runValidators: true },
  );
}

/** Deletes only the user's own budget; transactions are untouched. */
export async function deleteBudget(userId, id) {
  const budget = await Budget.findOneAndDelete({ _id: id, user: userId });

  if (!budget) throw ApiError.notFound("Budget not found");
}

/** A month's budgets with the amount spent so far. */
export async function listBudgetsWithProgress(userId, month) {
  const [budgets, expenseTotals] = await Promise.all([
    Budget.find({ user: userId, month }).sort({ category: 1 }),
    getExpenseTotalsByCategory(userId, month),
  ]);

  const spentByCategory = new Map(expenseTotals.map(({ category, total }) => [category, total]));

  return budgets.map((budget) => toProgress(budget, spentByCategory.get(budget.category) ?? 0));
}
