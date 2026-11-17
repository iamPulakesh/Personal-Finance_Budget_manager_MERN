// Zod schemas for the register and login request bodies.

import { z } from "zod";
import {
  NAME_MAX_LENGTH,
  NAME_PATTERN,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../constants/validation.js";

const NAME_PATTERN_MESSAGE = "Name can only contain letters, spaces, apostrophes, hyphens and dots";

const emailSchema = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const registerSchema = z.object({
  body: z.object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(1, { error: "Name is required", abort: true })
      .max(NAME_MAX_LENGTH, `Name must be at most ${NAME_MAX_LENGTH} characters`)
      .regex(NAME_PATTERN, NAME_PATTERN_MESSAGE),
    email: emailSchema,
    password: z
      .string({ error: "Password is required" })
      .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
      .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string({ error: "Password is required" }).min(1, "Password is required"),
  }),
});
