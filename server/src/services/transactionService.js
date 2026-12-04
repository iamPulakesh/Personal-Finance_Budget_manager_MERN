// Transaction queries, plus the monthly totals used by the dashboard and budgets.

import mongoose from "mongoose";
import { TRANSACTION_TYPES } from "../constants/transactionTypes.js";
import { Transaction } from "../models/Transaction.js";
import { ApiError } from "../utils/ApiError.js";
import { getDayStart, getMonthRange, getNextDayStart } from "../utils/dates.js";
import { roundMoney } from "../utils/money.js";

const NOT_FOUND_MESSAGE = "Transaction not found";

// month and from/to can be combined; the result is the overlap of all of them
function buildDateFilter({ month, from, to }) {
  const starts = [];
  const ends = [];

  if (month) {
    const { start, end } = getMonthRange(month);
    starts.push(start);
    ends.push(end);
  }
  if (from) starts.push(getDayStart(from));
  // "to" includes that whole day, so stop at the start of the next one
  if (to) ends.push(getNextDayStart(to));

  const range = {};
  if (starts.length > 0) range.$gte = new Date(Math.max(...starts));
  if (ends.length > 0) range.$lt = new Date(Math.min(...ends));
  return range;
}

// aggregate() does not cast ids like find() does
function buildMonthAggregationFilter(userId, month) {
  return { user: new mongoose.Types.ObjectId(userId), date: buildDateFilter({ month }) };
}

export function createTransaction(userId, data) {
  return Transaction.create({ ...data, user: userId });
}

// the user's transactions narrowed by any filters that were sent;
// the id is cast to ObjectId so the same filter also works in aggregate()
export function buildListFilter(userId, { type, category, month, from, to }) {
  const filter = { user: new mongoose.Types.ObjectId(userId) };
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (month || from || to) filter.date = buildDateFilter({ month, from, to });
  return filter;
}

/** Newest first, with optional filters and pagination. */
export async function listTransactions(userId, { page, limit, ...filters }) {
  const filter = buildListFilter(userId, filters);

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function updateTransaction(userId, id, data) {
  const transaction = await Transaction.findOneAndUpdate({ _id: id, user: userId }, data, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!transaction) throw ApiError.notFound(NOT_FOUND_MESSAGE);

  return transaction;
}

export async function deleteTransaction(userId, id) {
  const transaction = await Transaction.findOneAndDelete({ _id: id, user: userId });

  if (!transaction) throw ApiError.notFound(NOT_FOUND_MESSAGE);
}

/**
 * Totals per category for everything matching the filters (all pages, not just one),
 * largest first. Shows expenses unless the filter asks for income.
 */
export async function getCategorySummary(userId, filters) {
  const type = filters.type ?? TRANSACTION_TYPES.EXPENSE;

  const rows = await Transaction.aggregate([
    { $match: { ...buildListFilter(userId, filters), type } },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);

  return {
    type,
    byCategory: rows.map(({ _id, total }) => ({ category: _id, total: roundMoney(total) })),
  };
}

/** Income and expense totals. With a month, that month only; otherwise the whole account. */
export async function getTotalsByType(userId, month) {
  const match = month
    ? buildMonthAggregationFilter(userId, month)
    : { user: new mongoose.Types.ObjectId(userId) };
  const rows = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);

  const totalOf = (type) => roundMoney(rows.find((row) => row._id === type)?.total ?? 0);

  return { income: totalOf(TRANSACTION_TYPES.INCOME), expense: totalOf(TRANSACTION_TYPES.EXPENSE) };
}

/** Expense totals per category for a month, largest first. */
export async function getExpenseTotalsByCategory(userId, month) {
  const rows = await Transaction.aggregate([
    { $match: { ...buildMonthAggregationFilter(userId, month), type: TRANSACTION_TYPES.EXPENSE } },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);

  return rows.map(({ _id, total }) => ({ category: _id, total: roundMoney(total) }));
}
