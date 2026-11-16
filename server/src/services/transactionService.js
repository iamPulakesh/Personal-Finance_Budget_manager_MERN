// Transaction queries, plus the monthly totals used by the dashboard and budgets.

import mongoose from "mongoose";
import { TRANSACTION_TYPES } from "../constants/transactionTypes.js";
import { Transaction } from "../models/Transaction.js";
import { ApiError } from "../utils/ApiError.js";
import { getMonthRange } from "../utils/dates.js";
import { roundMoney } from "../utils/money.js";

const NOT_FOUND_MESSAGE = "Transaction not found";

function buildMonthDateFilter(month) {
  const { start, end } = getMonthRange(month);
  return { $gte: start, $lt: end };
}

// aggregate() does not cast ids like find() does
function buildMonthAggregationFilter(userId, month) {
  return { user: new mongoose.Types.ObjectId(userId), date: buildMonthDateFilter(month) };
}

export function createTransaction(userId, data) {
  return Transaction.create({ ...data, user: userId });
}

/** Newest first, with optional filters and pagination. */
export async function listTransactions(userId, { type, category, month, page, limit }) {
  const filter = { user: userId };
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (month) filter.date = buildMonthDateFilter(month);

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

/** Income and expense totals for a month. */
export async function getTotalsByType(userId, month) {
  const rows = await Transaction.aggregate([
    { $match: buildMonthAggregationFilter(userId, month) },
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
