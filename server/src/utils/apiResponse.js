// Sends every response in the same { success, message, data } shape.

import { HTTP_STATUS } from "../constants/httpStatus.js";

export function sendSuccess(res, data, { statusCode = HTTP_STATUS.OK, message } = {}) {
  res.status(statusCode).json({ success: true, message, data });
}

export function sendError(res, { statusCode, message, errors }) {
  res.status(statusCode).json({ success: false, message, errors });
}
