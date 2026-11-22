// Account logic: hashing passwords, creating users, checking logins and issuing tokens.

import bcrypt from "bcrypt";
import { BCRYPT_SALT_ROUNDS, MONGO_DUPLICATE_KEY_CODE } from "../constants/security.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { signToken } from "../utils/jwt.js";
import { isReportRecipient } from "./reportService.js";

// receivesReports lets the app show the "Email report" button to the owner only
const toPublicUser = ({ id, name, email }) => ({
  id,
  name,
  email,
  receivesReports: isReportRecipient(email),
});

const startSession = (user) => ({ user: toPublicUser(user), token: signToken(user.id) });

/** Creates an account; duplicate emails are caught by the unique index. */
export async function register({ name, email, password }) {
  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  try {
    const user = await User.create({ name, email, password: hashedPassword });
    return startSession(user);
  } catch (error) {
    if (error.code === MONGO_DUPLICATE_KEY_CODE) {
      throw ApiError.conflict("An account with this email already exists");
    }
    throw error;
  }
}

/** Same error for unknown email and wrong password. */
export async function login({ email, password }) {
  const user = await User.findOne({ email }).select("+password");
  const isValid = user !== null && (await bcrypt.compare(password, user.password));

  if (!isValid) throw ApiError.unauthorized("Invalid email or password");

  return startSession(user);
}

export async function getProfile(userId) {
  const user = await User.findById(userId);

  if (!user) throw ApiError.unauthorized("Account no longer exists");

  return toPublicUser(user);
}
