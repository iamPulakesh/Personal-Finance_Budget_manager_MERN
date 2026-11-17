// Handles transaction requests: create, list, category summary, update and delete.

import { HTTP_STATUS } from "../constants/httpStatus.js";
import * as transactionService from "../services/transactionService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function create(req, res) {
  const transaction = await transactionService.createTransaction(req.user.id, req.validated.body);
  sendSuccess(
    res,
    { transaction },
    { statusCode: HTTP_STATUS.CREATED, message: "Transaction added" },
  );
}

export async function list(req, res) {
  const result = await transactionService.listTransactions(req.user.id, req.validated.query);
  sendSuccess(res, result);
}

export async function summary(req, res) {
  const result = await transactionService.getCategorySummary(req.user.id, req.validated.query);
  sendSuccess(res, result);
}

export async function update(req, res) {
  const { params, body } = req.validated;
  const transaction = await transactionService.updateTransaction(req.user.id, params.id, body);
  sendSuccess(res, { transaction }, { message: "Transaction updated" });
}

export async function remove(req, res) {
  await transactionService.deleteTransaction(req.user.id, req.validated.params.id);
  sendSuccess(res, null, { message: "Transaction deleted" });
}
