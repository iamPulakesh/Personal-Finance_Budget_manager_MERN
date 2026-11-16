// Handles register, login and profile requests by calling the auth service.

import { HTTP_STATUS } from "../constants/httpStatus.js";
import * as authService from "../services/authService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function register(req, res) {
  const session = await authService.register(req.validated.body);
  sendSuccess(res, session, { statusCode: HTTP_STATUS.CREATED, message: "Account created" });
}

export async function login(req, res) {
  const session = await authService.login(req.validated.body);
  sendSuccess(res, session, { message: "Logged in" });
}

export async function getProfile(req, res) {
  const user = await authService.getProfile(req.user.id);
  sendSuccess(res, { user });
}
