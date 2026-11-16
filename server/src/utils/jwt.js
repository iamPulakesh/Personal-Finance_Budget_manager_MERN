// Creates and verifies the JWTs used for login sessions.

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, { subject: String(userId), expiresIn: env.JWT_EXPIRES_IN });
}

/** Returns the user id; throws if the token is invalid or expired. */
export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET).sub;
}
