// Builds the dashboard: monthly totals, spending by category and budget progress.

import { roundMoney } from "../utils/money.js";
import { listBudgetsWithProgress } from "./budgetService.js";
import { getExpenseTotalsByCategory, getTotalsByType } from "./transactionService.js";

/** Totals, expenses by category and budget progress for a month. */
export async function getDashboard(userId, month) {
  const [{ income, expense }, expenseByCategory, budgets] = await Promise.all([
    getTotalsByType(userId, month),
    getExpenseTotalsByCategory(userId, month),
    listBudgetsWithProgress(userId, month),
  ]);

  return {
    month,
    totals: { income, expense, balance: roundMoney(income - expense) },
    expenseByCategory,
    budgets,
  };
}
