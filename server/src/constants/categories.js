// The fixed income and expense categories, defined once for the whole app.

import { TRANSACTION_TYPES } from "./transactionTypes.js";

export const EXPENSE_CATEGORIES = Object.freeze([
  "Food",
  "Food@Brainware",
  "Vegetables",
  "Rent",
  "Transport",
  "Utilities",
  "Entertainment",
  "Health",
  "Grooming",
  "Other",
]);

export const INCOME_CATEGORIES = Object.freeze(["Salary", "Other"]);

export const CATEGORIES_BY_TYPE = Object.freeze({
  [TRANSACTION_TYPES.INCOME]: INCOME_CATEGORIES,
  [TRANSACTION_TYPES.EXPENSE]: EXPENSE_CATEGORIES,
});

export const ALL_CATEGORIES = Object.freeze([
  ...new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]),
]);
