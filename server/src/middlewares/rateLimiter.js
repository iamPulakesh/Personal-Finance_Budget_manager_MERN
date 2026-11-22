// Limits how often one IP can call login and register, and how often the report email can be sent.

import rateLimit from "express-rate-limit";
import { REPORT_SEND_NOW_MAX_REQUESTS, REPORT_SEND_NOW_WINDOW_MS } from "../constants/report.js";
import { AUTH_RATE_LIMIT_MAX_REQUESTS, AUTH_RATE_LIMIT_WINDOW_MS } from "../constants/security.js";
import { ApiError } from "../utils/ApiError.js";

export const authRateLimiter = rateLimit({
  windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
  limit: AUTH_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(ApiError.tooManyRequests("Too many attempts, please try again later")),
});

export const reportRateLimiter = rateLimit({
  windowMs: REPORT_SEND_NOW_WINDOW_MS,
  limit: REPORT_SEND_NOW_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(ApiError.tooManyRequests("Too many report emails, please try again in an hour")),
});
