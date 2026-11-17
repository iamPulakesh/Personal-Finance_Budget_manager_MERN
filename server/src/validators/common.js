// Zod pieces shared by the other validators: ids, months, money and dates.

import { z } from "zod";
import {
  FUTURE_DATE_TOLERANCE_MS,
  MAX_AMOUNT,
  MIN_AMOUNT,
  MONEY_DECIMAL_PLACES,
  MONTH_PATTERN,
  OBJECT_ID_PATTERN,
} from "../constants/validation.js";
import { hasValidPrecision } from "../utils/money.js";

export const objectIdSchema = z.string().regex(OBJECT_ID_PATTERN, "Invalid id");

export const idParamsSchema = z.object({ id: objectIdSchema });

export const monthSchema = z.string().regex(MONTH_PATTERN, "Month must be in YYYY-MM format");

export const createMoneySchema = (label) =>
  z
    .number({ error: `${label} must be a number` })
    .min(MIN_AMOUNT, `${label} must be greater than zero`)
    .max(MAX_AMOUNT, `${label} is too large`)
    .refine(hasValidPrecision, `${label} can have at most ${MONEY_DECIMAL_PLACES} decimal places`);

// accepts YYYY-MM-DD or a full ISO datetime; rejects future dates
export const pastOrPresentDateSchema = z
  .union([z.iso.date(), z.iso.datetime()], { error: "Date must be a valid date" })
  .transform((value) => new Date(value))
  .refine((date) => date.getTime() <= Date.now() + FUTURE_DATE_TOLERANCE_MS, {
    error: "Date cannot be in the future",
  });

// optional YYYY-MM-DD used as one end of a date-range filter
export const filterDateSchema = z.iso
  .date({ error: "Date must be in YYYY-MM-DD format" })
  .optional();

// for .refine(): YYYY-MM-DD strings sort like dates, so a plain comparison works
export const isDateRangeInOrder = ({ from, to }) => !from || !to || from <= to;

export const DATE_RANGE_ORDER_ERROR = {
  path: ["to"],
  error: "The 'To' date can't be before the 'From' date",
};
