export const TRANSACTION_TYPES = Object.freeze({ INCOME: "income", EXPENSE: "expense" });

export const TRANSACTION_TYPE_OPTIONS = Object.freeze([
  { value: TRANSACTION_TYPES.EXPENSE, label: "Expense" },
  { value: TRANSACTION_TYPES.INCOME, label: "Income" },
]);

export const BUDGET_STATUS = Object.freeze({ OK: "ok", WARNING: "warning", EXCEEDED: "exceeded" });

export const LOCALE = "en-IN";
export const CURRENCY = "INR";

export const TRANSACTIONS_PAGE_SIZE = 10;
export const NOTICE_DURATION_MS = 5000;
export const TOKEN_STORAGE_KEY = "pfm_token";

// keep in sync with server/src/constants/validation.js
export const VALIDATION = Object.freeze({
  NAME_MAX_LENGTH: 50,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 72,
  DESCRIPTION_MAX_LENGTH: 200,
  MIN_AMOUNT: 0.01,
  MAX_AMOUNT: 1_000_000_000,
  AMOUNT_STEP: 0.01,
});

export const CHART_COLORS = Object.freeze([
  "#4f46e5",
  "#0ea5e9",
  "#14b8a6",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#64748b",
]);
