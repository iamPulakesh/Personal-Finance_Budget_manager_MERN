import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { AUTH_RATE_LIMIT_MAX_REQUESTS, AUTH_RATE_LIMIT_WINDOW_MS } from "../constants/security.js";
import { ApiError } from "../utils/ApiError.js";

export const authRateLimiter = rateLimit({
  windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
  limit: AUTH_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  handler: (_req, _res, next) =>
    next(ApiError.tooManyRequests("Too many attempts, please try again later")),
});
