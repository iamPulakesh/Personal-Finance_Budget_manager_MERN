// Handles reminder requests: list, create, update, mark paid and delete.

import { HTTP_STATUS } from "../constants/httpStatus.js";
import * as reminderService from "../services/reminderService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function list(req, res) {
  const reminders = await reminderService.listReminders(req.user.id, req.validated.query.status);
  sendSuccess(res, { reminders });
}

export async function create(req, res) {
  const reminder = await reminderService.createReminder(req.user.id, req.validated.body);
  sendSuccess(res, { reminder }, { statusCode: HTTP_STATUS.CREATED, message: "Reminder added" });
}

export async function update(req, res) {
  const { params, body } = req.validated;
  const reminder = await reminderService.updateReminder(req.user.id, params.id, body);
  sendSuccess(res, { reminder }, { message: "Reminder updated" });
}

export async function pay(req, res) {
  const result = await reminderService.payReminder(req.user.id, req.validated.params.id);
  sendSuccess(res, result, { message: "Reminder marked as paid" });
}

export async function remove(req, res) {
  await reminderService.deleteReminder(req.user.id, req.validated.params.id);
  sendSuccess(res, null, { message: "Reminder deleted" });
}
