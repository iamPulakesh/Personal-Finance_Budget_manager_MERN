// Checks the Bearer token on protected routes and puts the user's id on req.user.

import { ApiError } from "../utils/ApiError.js";
import { verifyToken } from "../utils/jwt.js";

export function authenticate(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(ApiError.unauthorized("Authentication required"));
  }

  try {
    req.user = { id: verifyToken(token) };
    next();
  } catch {
    next(ApiError.unauthorized("Invalid or expired token"));
  }
}
