import * as budgetService from "../services/budgetService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function list(req, res) {
  const budgets = await budgetService.listBudgetsWithProgress(
    req.user.id,
    req.validated.query.month,
  );
  sendSuccess(res, { budgets });
}

export async function upsert(req, res) {
  const budget = await budgetService.upsertBudget(req.user.id, req.validated.body);
  sendSuccess(res, { budget }, { message: "Budget saved" });
}
