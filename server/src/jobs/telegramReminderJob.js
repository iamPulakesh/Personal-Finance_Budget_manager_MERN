// Sends a Telegram message when a reminder's due date and time arrive.
// The bot token and chat id live in the environment, not in the reminder code.
// Checked every minute in India time. A reminder is claimed before sending, so a restart
// or a second server cannot deliver the same bill twice. A failed send is tried again.

import { env } from "../config/env.js";
import { REMINDER_STATUS } from "../constants/reminder.js";
import { Reminder } from "../models/Reminder.js";

const TIME_ZONE = "Asia/Kolkata";
const CHECK_INTERVAL_MS = 60 * 1000;
const TELEGRAM_TIMEOUT_MS = 15_000;
const MAX_SENDS_PER_CHECK = 10;
const DEFAULT_NOTIFY_TIME = "09:00";

let isChecking = false;

export function isTelegramConfigured() {
  return Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
}

// "YYYY-MM-DD" and "HH:mm" as a clock in India shows them. "HH:mm" strings sort in time order.
export function getIndiaClock(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );

  const hour = parts.hour === "24" ? "00" : parts.hour;
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${hour}:${parts.minute}` };
}

// dueDate is stored at UTC midnight of the calendar day the user picked.
export function isReminderDue(dueDate, notifyTime, clock) {
  const dueDay = dueDate.toISOString().slice(0, 10);
  const time = notifyTime || DEFAULT_NOTIFY_TIME;
  if (dueDay < clock.day) return true;
  if (dueDay > clock.day) return false;
  return time <= clock.time;
}

function formatClock(hhmm) {
  const [hour, minute] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(2020, 0, 1, hour, minute)).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function formatReminder(reminder) {
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(reminder.amount);
  const due = reminder.dueDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const when = `${due}, ${formatClock(reminder.notifyTime || DEFAULT_NOTIFY_TIME)} IST`;
  const lines = [
    "Bill reminder",
    "",
    reminder.title,
    `${money} · ${reminder.category}`,
    `Due ${when}`,
  ];
  if (reminder.note) lines.push("", reminder.note);
  return lines.join("\n");
}

async function sendTelegramMessage(text) {
  let response;
  try {
    response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(`Couldn't reach Telegram: ${error.message}`);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) {
    throw new Error(body?.description || "Telegram refused the message");
  }
}

async function sendDueReminders(now = new Date()) {
  const clock = getIndiaClock(now);
  const pending = await Reminder.find({ status: REMINDER_STATUS.PENDING, notifiedAt: null })
    .sort({ dueDate: 1, _id: 1 })
    .limit(50);

  let sent = 0;
  for (const reminder of pending) {
    if (sent >= MAX_SENDS_PER_CHECK) return;
    if (!isReminderDue(reminder.dueDate, reminder.notifyTime, clock)) continue;

    // claim first so overlapping checks cannot both send
    const claimed = await Reminder.findOneAndUpdate(
      { _id: reminder.id, status: REMINDER_STATUS.PENDING, notifiedAt: null },
      { $set: { notifiedAt: new Date() } },
    );
    if (!claimed) continue;

    try {
      await sendTelegramMessage(formatReminder(claimed));
      sent += 1;
      console.info(`Telegram reminder sent: ${claimed.title}`);
    } catch (error) {
      await Reminder.updateOne({ _id: claimed.id }, { $set: { notifiedAt: null } });
      console.error(`Telegram reminder failed, will retry: ${error.message}`);
      return;
    }
  }
}

async function check() {
  if (isChecking) return;
  isChecking = true;
  try {
    await sendDueReminders();
  } catch (error) {
    console.error("Telegram reminder check failed, will retry:", error.message);
  } finally {
    isChecking = false;
  }
}

export function startTelegramReminderJob() {
  if (!isTelegramConfigured()) {
    console.info("Telegram reminders: off (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set)");
    return;
  }
  console.info("Telegram reminders: on, checked every minute (India time)");
  check();
  setInterval(check, CHECK_INTERVAL_MS);
}
