// Sends the income and expense category lists.

import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../constants/categories.js";
import { sendSuccess } from "../utils/apiResponse.js";

export function listCategories(_req, res) {
  sendSuccess(res, { income: INCOME_CATEGORIES, expense: EXPENSE_CATEGORIES });
}
