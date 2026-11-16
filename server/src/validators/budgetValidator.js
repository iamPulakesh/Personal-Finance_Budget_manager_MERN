// Zod schemas for the budget requests.

import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../constants/categories.js";
import { createMoneySchema, idParamsSchema, monthSchema } from "./common.js";

export const listBudgetsSchema = z.object({ query: z.object({ month: monthSchema }) });

export const upsertBudgetSchema = z.object({
  body: z.object({
    category: z.enum(EXPENSE_CATEGORIES, {
      error: "Budgets can only be set for expense categories",
    }),
    month: monthSchema,
    limit: createMoneySchema("Budget limit"),
  }),
});

export const deleteBudgetSchema = z.object({ params: idParamsSchema });
