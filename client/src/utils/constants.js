// Client constants: transaction types, locale, page size, validation limits and nav links.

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
  // starts with a letter; then letters (any language), spaces, ' - and .
  NAME_PATTERN: /^\p{L}[\p{L}\p{M} .'-]*$/u,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 72,
  DESCRIPTION_MAX_LENGTH: 200,
  MIN_AMOUNT: 0.01,
  MAX_AMOUNT: 1_000_000_000,
  AMOUNT_STEP: 0.01,
});

// colors are defined in index.css (--chart-1 ... --chart-7)
export const CHART_COLORS = Object.freeze(
  Array.from({ length: 7 }, (_, index) => `var(--chart-${index + 1})`),
);

export const NAV_ITEMS = Object.freeze([
  { to: "/", label: "Dashboard", end: true },
  { to: "/transactions", label: "Transactions" },
  { to: "/budgets", label: "Budgets" },
]);
