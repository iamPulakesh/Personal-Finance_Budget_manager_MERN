// Zod schemas for creating, updating, deleting and listing transactions.

import { z } from "zod";
import { ALL_CATEGORIES, CATEGORIES_BY_TYPE } from "../constants/categories.js";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants/pagination.js";
import { TRANSACTION_TYPE_VALUES } from "../constants/transactionTypes.js";
import { DESCRIPTION_MAX_LENGTH } from "../constants/validation.js";
import {
  createMoneySchema,
  idParamsSchema,
  monthSchema,
  pastOrPresentDateSchema,
} from "./common.js";

const transactionBodySchema = z
  .object({
    type: z.enum(TRANSACTION_TYPE_VALUES, { error: "Type must be income or expense" }),
    amount: createMoneySchema("Amount"),
    category: z.enum(ALL_CATEGORIES, { error: "Choose a valid category" }),
    description: z
      .string()
      .trim()
      .max(
        DESCRIPTION_MAX_LENGTH,
        `Description must be at most ${DESCRIPTION_MAX_LENGTH} characters`,
      )
      .default(""),
    date: pastOrPresentDateSchema,
  })
  .refine(({ type, category }) => CATEGORIES_BY_TYPE[type].includes(category), {
    path: ["category"],
    error: "Category does not match the transaction type",
  });

export const createTransactionSchema = z.object({ body: transactionBodySchema });

export const updateTransactionSchema = z.object({
  params: idParamsSchema,
  body: transactionBodySchema,
});

export const deleteTransactionSchema = z.object({ params: idParamsSchema });

export const listTransactionsSchema = z.object({
  query: z.object({
    type: z.enum(TRANSACTION_TYPE_VALUES).optional(),
    category: z.enum(ALL_CATEGORIES).optional(),
    month: monthSchema.optional(),
    page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
    limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  }),
});
