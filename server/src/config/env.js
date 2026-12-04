// Loads environment variables and validates them at startup, so a bad config fails fast.

import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: z.string().min(1),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.string().default("7d"),
    CLIENT_ORIGIN: z.url().default("http://localhost:5173"),

    // monthly expense report: off unless REPORT_EMAIL is set.
    // the report covers the account with this email and is sent to the same address.
    REPORT_EMAIL: z
      .email()
      .transform((email) => email.toLowerCase())
      .optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    REPORT_FROM: z.string().min(1).default("FinanceManager <onboarding@resend.dev>"),

    // bill reminders: off unless both are set. messages go to this one chat.
    TELEGRAM_BOT_TOKEN: z.string().min(1).optional(),
    TELEGRAM_CHAT_ID: z
      .string()
      .regex(/^-?\d+$/, "TELEGRAM_CHAT_ID must be a numeric chat id")
      .optional(),
  })
  .refine((env) => !env.REPORT_EMAIL || env.RESEND_API_KEY, {
    path: ["RESEND_API_KEY"],
    error: "RESEND_API_KEY is required when REPORT_EMAIL is set",
  })
  .refine((env) => Boolean(env.TELEGRAM_BOT_TOKEN) === Boolean(env.TELEGRAM_CHAT_ID), {
    path: ["TELEGRAM_CHAT_ID"],
    error: "Set both TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, or leave both empty",
  });

// a blank line like "REPORT_EMAIL=" counts as not set
const setVariables = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => value !== ""),
);

const parsed = envSchema.safeParse(setVariables);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
