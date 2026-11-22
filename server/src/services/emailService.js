// Sends email through Resend's HTTP API (Render's free plan blocks the usual SMTP email ports).

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const RESEND_URL = "https://api.resend.com/emails";
const EMAIL_TIMEOUT_MS = 15_000;

// Resend explains a refusal in { message }; fall back to the raw text
async function readFailureReason(response) {
  const body = await response.text();
  try {
    return JSON.parse(body).message ?? body;
  } catch {
    return body;
  }
}

/** attachments: [{ filename, content: Buffer }] */
export async function sendEmail({ to, subject, html, text, attachments = [] }) {
  let response;
  try {
    response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.REPORT_FROM,
        to: [to],
        subject,
        html,
        text,
        attachments: attachments.map(({ filename, content }) => ({
          filename,
          content: content.toString("base64"),
        })),
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });
  } catch (error) {
    throw ApiError.badGateway(`Couldn't reach the email service: ${error.message}`);
  }

  if (!response.ok) {
    throw ApiError.badGateway(`The email service refused: ${await readFailureReason(response)}`);
  }
}
