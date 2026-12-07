// Telegram for this app: bill reminders, marking one paid, and saving an expense
// from the chat: "50 for food" saves straight away, and a bare amount ("50", or
// "50 lunch at canteen") gets category buttons to tap. The bot token and chat id live
// in the environment. Outgoing reminders are checked every minute in India time.
// A reminder is claimed before sending, so a restart cannot deliver it twice.
// Incoming messages are read with long polling, and only this chat is accepted.

import { env } from "../config/env.js";
import { EXPENSE_CATEGORIES } from "../constants/categories.js";
import { REMINDER_STATUS } from "../constants/reminder.js";
import { TRANSACTION_TYPES } from "../constants/transactionTypes.js";
import { DESCRIPTION_MAX_LENGTH, MAX_AMOUNT, MIN_AMOUNT } from "../constants/validation.js";
import { Reminder } from "../models/Reminder.js";
import { User } from "../models/User.js";
import { payReminder } from "../services/reminderService.js";
import { createTransaction, getTotalsByType } from "../services/transactionService.js";
import { hasValidPrecision, roundMoney } from "../utils/money.js";

const TIME_ZONE = "Asia/Kolkata";
const CHECK_INTERVAL_MS = 60 * 1000;
const TELEGRAM_TIMEOUT_MS = 15_000;
const POLL_TIMEOUT_SECONDS = 25;
const POLL_REQUEST_TIMEOUT_MS = 35_000;
const MAX_SENDS_PER_CHECK = 10;
const DEFAULT_NOTIFY_TIME = "09:00";

const FORMAT_REPLY = [
  "Send an amount and tap a category, e.g. 70 or 70 lunch at canteen.",
  "Or type it in one go: <amount> for <category_of_expense>",
].join("\n");
const COMMANDS_REPLY = [
  "Commands",
  "bal",
  "<amount> (then tap a category)",
  "<amount> <note> (then tap a category)",
  "<amount> for <category_of_expense>",
].join("\n");

// category buttons, 3 per row; a tap sends back "cat:<category>" or "cancel"
const CATEGORY_BUTTONS_PER_ROW = 3;
const CATEGORY_CALLBACK_PREFIX = "cat:";
const CANCEL_CALLBACK = "cancel";
// prompts already answered, so a quick double tap can't save the expense twice
const MAX_REMEMBERED_PROMPTS = 500;
const answeredPrompts = new Set();
const CONFLICT_WAIT_MS = 20_000;

let isChecking = false;
let isPolling = false;
let listening = false;
let stopPolling = false;
let conflictNoted = false;
let pollOffset = 0;
const pollController = new AbortController();

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTelegramConflict(error) {
  return String(error.message).toLowerCase().includes("terminated by other getupdates");
}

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

// "Paid", "paid", "paid." and the /paid command. Nothing else counts.
export function isPaidCommand(text) {
  if (typeof text !== "string") return false;
  const word = text
    .trim()
    .toLowerCase()
    .replace(/[.!]+$/, "");
  return word === "paid" || word === "/paid" || /^\/paid@[a-z0-9_]+$/.test(word);
}

// "bal" asks for the account's available balance. Nothing else counts.
export function isBalanceCommand(text) {
  if (typeof text !== "string") return false;
  const word = text
    .trim()
    .toLowerCase()
    .replace(/[.!]+$/, "");
  return word === "bal" || word === "/bal" || /^\/bal@[a-z0-9_]+$/.test(word);
}

// "commands" lists what this chat accepts.
export function isCommandsCommand(text) {
  if (typeof text !== "string") return false;
  const word = text
    .trim()
    .toLowerCase()
    .replace(/[.!]+$/, "");
  return word === "commands" || word === "/commands" || /^\/commands@[a-z0-9_]+$/.test(word);
}

// an amount, optionally followed by a note: "70", "₹70 lunch", "70 for food at university"
const EXPENSE_MESSAGE = /^(?:₹\s*|rs\.?\s*)?([\d,]+(?:\.\d+)?)(?:\s+(\S.*))?$/i;
const FOR_PREFIX = /^for\s+(\S.*)$/i;
const EXPENSE_HINT = "Couldn't save that. Send an amount, e.g. 70 or 70 for food";

// the first category named in the text, or null
function matchExpenseCategory(detail) {
  const lower = detail.toLowerCase();
  let found = null;
  let foundAt = Infinity;

  for (const category of EXPENSE_CATEGORIES) {
    const pattern = new RegExp(`(?:^|\\s)${category.toLowerCase()}(?=\\s|$)`, "i");
    const index = lower.search(pattern);
    if (index !== -1 && index < foundAt) {
      found = category;
      foundAt = index;
    }
  }

  return found;
}

/**
 * "50 for food at university" -> amount 50, category Food, description "for food at university".
 * "50" or "50 lunch at canteen" -> category null, so the bot asks with buttons.
 * "50 for lunch" names no category, so it is asked about too.
 * Returns null when the text is not an expense message.
 */
export function parseExpenseMessage(text) {
  if (typeof text !== "string") return null;
  const match = text.trim().match(EXPENSE_MESSAGE);
  if (!match) return null;

  const amount = Number(match[1].replace(/,/g, ""));
  const detail = (match[2] ?? "").replace(/\s+/g, " ").trim();
  if (
    !Number.isFinite(amount) ||
    amount < MIN_AMOUNT ||
    amount > MAX_AMOUNT ||
    !hasValidPrecision(amount)
  ) {
    return { error: EXPENSE_HINT };
  }

  // only the "<amount> for <category>" form takes the category from the text
  const forDetail = detail.match(FOR_PREFIX)?.[1];
  return {
    amount,
    category: forDetail ? matchExpenseCategory(forDetail) : null,
    description: detail.slice(0, DESCRIPTION_MAX_LENGTH),
  };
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
  lines.push("", "Reply Paid to mark it paid.");
  return lines.join("\n");
}

async function sendTelegramMessage(text) {
  const result = await callTelegram(
    "sendMessage",
    { chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true },
    TELEGRAM_TIMEOUT_MS,
  );
  return result?.message_id ?? null;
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
      const messageId = await sendTelegramMessage(formatReminder(claimed));
      if (messageId) {
        await Reminder.updateOne({ _id: claimed.id }, { $set: { telegramMessageId: messageId } });
      }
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

function formatDueDay(dueDate) {
  return new Date(dueDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function callTelegram(method, payload, timeoutMs, signal) {
  const signals = [AbortSignal.timeout(timeoutMs)];
  if (signal) signals.push(signal);

  let response;
  try {
    response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.any(signals),
    });
  } catch (error) {
    // shutting down, or another session still holds the poll: the caller decides
    if (signal?.aborted) {
      const stopped = new Error("Telegram polling stopped");
      stopped.name = "AbortError";
      throw stopped;
    }
    throw new Error(`Couldn't reach Telegram: ${error.message}`);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.ok) {
    throw new Error(body?.description || "Telegram refused the request");
  }
  return body.result;
}

// a reply to a reminder message targets that bill; otherwise one open bill is unambiguous
async function findReminderToPay(replyMessageId) {
  if (replyMessageId) {
    const replied = await Reminder.findOne({ telegramMessageId: replyMessageId });
    if (replied) return { reminder: replied };
  }

  const pending = await Reminder.find({ status: REMINDER_STATUS.PENDING }).sort({
    dueDate: 1,
    _id: 1,
  });
  if (pending.length === 1) return { reminder: pending[0] };
  if (pending.length === 0) return { reminder: null };

  const notified = pending.filter((reminder) => reminder.notifiedAt);
  if (notified.length === 1) return { reminder: notified[0] };
  return { reminder: null, choices: pending };
}

async function handlePaidMessage(replyMessageId) {
  const { reminder, choices } = await findReminderToPay(replyMessageId);

  if (!reminder && choices) {
    const lines = ["Reply Paid to the reminder you have paid:", ""];
    for (const choice of choices) lines.push(`• ${choice.title}`);
    await sendTelegramMessage(lines.join("\n"));
    return;
  }

  if (!reminder) {
    await sendTelegramMessage("There's no open reminder to mark as paid.");
    return;
  }

  if (reminder.status === REMINDER_STATUS.PAID) {
    await sendTelegramMessage(`${reminder.title} is already paid.`);
    return;
  }

  const { nextReminder } = await payReminder(reminder.user, reminder.id);
  const lines = [`Marked ${reminder.title} as paid. It was added to this month's expenses.`];
  if (nextReminder) lines.push(`Next one is set for ${formatDueDay(nextReminder.dueDate)}.`);
  await sendTelegramMessage(lines.join("\n"));
  console.info(`Telegram marked paid: ${reminder.title}`);
}

// the person typing in this chat: their own account, not the seeded demo account
async function findChatAccount() {
  const users = await User.find().sort({ createdAt: 1 });
  if (users.length === 0) return null;
  if (users.length === 1) return users[0];

  const people = users.filter((user) => user.email !== "demo@example.com");
  if (people.length === 1) return people[0];

  const latestReminder = await Reminder.findOne().sort({ updatedAt: -1 });
  if (latestReminder) return User.findById(latestReminder.user);
  return users[users.length - 1];
}

const NO_ACCOUNT_REPLY = "Couldn't save that expense because there is no account yet.";

const formatRupees = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);

const savedExpenseText = ({ amount, category, description }) =>
  [`Added ${formatRupees(amount)} · ${category}`, description].filter(Boolean).join("\n");

// saves the expense to the chat's account; false when there is no account yet
async function createChatExpense({ amount, category, description }) {
  const account = await findChatAccount();
  if (!account) return false;

  await createTransaction(account.id, {
    type: TRANSACTION_TYPES.EXPENSE,
    amount,
    category,
    description,
    date: new Date(),
  });
  console.info(`Telegram expense saved: ${amount} ${category}`);
  return true;
}

// "70 for food": the category was typed, so save straight away
async function saveTelegramExpense(expense) {
  const saved = await createChatExpense(expense);
  await sendTelegramMessage(saved ? savedExpenseText(expense) : NO_ACCOUNT_REPLY);
}

// each button carries the amount and category ("cat:70:Food"), well under Telegram's 64-byte limit
function buildCategoryKeyboard(amount) {
  const buttons = EXPENSE_CATEGORIES.map((category) => ({
    text: category,
    callback_data: `${CATEGORY_CALLBACK_PREFIX}${amount}:${category}`,
  }));
  const rows = [];
  for (let start = 0; start < buttons.length; start += CATEGORY_BUTTONS_PER_ROW) {
    rows.push(buttons.slice(start, start + CATEGORY_BUTTONS_PER_ROW));
  }
  rows.push([{ text: "✕ Cancel", callback_data: CANCEL_CALLBACK }]);
  return rows;
}

// "70" or "70 lunch at canteen": ask which category. The question replies to the
// user's message, so a tap can read the note back from it.
async function askForCategory(message, expense) {
  const heading = [formatRupees(expense.amount), expense.description].filter(Boolean).join(" · ");
  await callTelegram(
    "sendMessage",
    {
      chat_id: env.TELEGRAM_CHAT_ID,
      text: `${heading}\nWhich category?`,
      reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true },
      reply_markup: { inline_keyboard: buildCategoryKeyboard(expense.amount) },
    },
    TELEGRAM_TIMEOUT_MS,
  );
}

// these two only tidy up the chat; if Telegram refuses (e.g. a very old tap), log it and move on
function answerTap(queryId, text) {
  return callTelegram(
    "answerCallbackQuery",
    { callback_query_id: queryId, text },
    TELEGRAM_TIMEOUT_MS,
  ).catch((error) => console.error("Telegram tap answer failed:", error.message));
}

// rewriting the question also removes its buttons
function replaceQuestion(question, text) {
  return callTelegram(
    "editMessageText",
    { chat_id: question.chat.id, message_id: question.message_id, text },
    TELEGRAM_TIMEOUT_MS,
  ).catch((error) => console.error("Telegram message edit failed:", error.message));
}

function rememberAnswered(questionId) {
  answeredPrompts.add(questionId);
  if (answeredPrompts.size > MAX_REMEMBERED_PROMPTS) {
    answeredPrompts.delete(answeredPrompts.values().next().value);
  }
}

// "cat:70:Food" -> { amount: 70, category: "Food" }, or null
function readCategoryTap(data) {
  if (typeof data !== "string" || !data.startsWith(CATEGORY_CALLBACK_PREFIX)) return null;
  const [amountText, ...categoryParts] = data.slice(CATEGORY_CALLBACK_PREFIX.length).split(":");
  const amount = Number(amountText);
  const category = categoryParts.join(":");
  if (!Number.isFinite(amount) || !EXPENSE_CATEGORIES.includes(category)) return null;
  return { amount, category };
}

async function handleCategoryTap(query) {
  const question = query.message;
  // taps from any other chat are ignored, like messages
  if (!question || String(question.chat?.id) !== env.TELEGRAM_CHAT_ID) return;

  if (answeredPrompts.has(question.message_id)) {
    await answerTap(query.id, "Already done");
    return;
  }

  if (query.data === CANCEL_CALLBACK) {
    rememberAnswered(question.message_id);
    await answerTap(query.id, "Cancelled");
    await replaceQuestion(question, "Cancelled, nothing was saved.");
    return;
  }

  const tap = readCategoryTap(query.data);
  if (!tap) {
    rememberAnswered(question.message_id);
    await answerTap(query.id, "That option no longer exists");
    await replaceQuestion(question, "That category no longer exists. Send the amount again.");
    return;
  }

  // the note comes from the user's message; without it the expense is saved without one
  const original = parseExpenseMessage(question.reply_to_message?.text);
  const description = original?.amount === tap.amount ? original.description : "";
  const expense = { ...tap, description };

  const saved = await createChatExpense(expense);
  rememberAnswered(question.message_id);
  await answerTap(query.id, saved ? `Saved under ${tap.category}` : "No account yet");
  await replaceQuestion(question, saved ? savedExpenseText(expense) : NO_ACCOUNT_REPLY);
}

async function handleBalanceMessage() {
  const account = await findChatAccount();
  if (!account) {
    await sendTelegramMessage("Couldn't read the balance because there is no account yet.");
    return;
  }

  const { income, expense } = await getTotalsByType(account.id);
  const balance = roundMoney(income - expense);
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    balance,
  );
  await sendTelegramMessage(`Available Balance - ${money}`);
}

async function handleUpdate(update) {
  if (update.callback_query) {
    await handleCategoryTap(update.callback_query);
    return;
  }

  const message = update.message;
  if (!message || message.from?.is_bot) return;
  if (String(message.chat?.id) !== env.TELEGRAM_CHAT_ID) return;
  if (!message.text) return;

  if (isPaidCommand(message.text)) {
    await handlePaidMessage(message.reply_to_message?.message_id);
    return;
  }

  if (isBalanceCommand(message.text)) {
    await handleBalanceMessage();
    return;
  }

  if (isCommandsCommand(message.text)) {
    await sendTelegramMessage(COMMANDS_REPLY);
    return;
  }

  const expense = parseExpenseMessage(message.text);
  if (!expense) {
    await sendTelegramMessage(FORMAT_REPLY);
    return;
  }
  if (expense.error) {
    await sendTelegramMessage(expense.error);
    return;
  }
  if (!expense.category) {
    await askForCategory(message, expense);
    return;
  }
  await saveTelegramExpense(expense);
}

// another dev server, or a restart, can still be holding Telegram's one poll slot
async function waitForPollSlot(error) {
  if (!conflictNoted) {
    console.info("Telegram is waiting for the other session to finish, then it will continue.");
    conflictNoted = true;
  }
  await delay(isTelegramConflict(error) ? CONFLICT_WAIT_MS : 5000);
}

async function pollOnce() {
  if (isPolling || stopPolling) return;
  isPolling = true;
  try {
    const updates = await callTelegram(
      "getUpdates",
      {
        offset: pollOffset,
        timeout: POLL_TIMEOUT_SECONDS,
        // callback_query = a tap on a category button
        allowed_updates: ["message", "callback_query"],
      },
      POLL_REQUEST_TIMEOUT_MS,
      pollController.signal,
    );
    conflictNoted = false;

    for (const update of updates ?? []) {
      try {
        await handleUpdate(update);
        pollOffset = update.update_id + 1;
      } catch (error) {
        console.error("Telegram message failed, will retry:", error.message);
        return;
      }
    }
  } catch (error) {
    if (stopPolling || error.name === "AbortError") return;
    const message = String(error.message).toLowerCase();
    // getUpdates refuses while a webhook is set; this bot only needs polling
    if (message.includes("webhook")) {
      await callTelegram("deleteWebhook", {}, TELEGRAM_TIMEOUT_MS).catch(() => {});
    }
    if (isTelegramConflict(error)) {
      await waitForPollSlot(error);
      return;
    }
    console.error("Telegram poll failed, will retry:", error.message);
    await delay(5000);
  } finally {
    isPolling = false;
  }
}

// drop messages already sitting in the queue, so an old "Paid" does not mark a new bill
async function skipBacklog() {
  let offset = 0;
  for (;;) {
    const updates = await callTelegram(
      "getUpdates",
      { timeout: 0, offset },
      TELEGRAM_TIMEOUT_MS,
      pollController.signal,
    );
    if (!updates?.length) {
      pollOffset = offset;
      return;
    }
    offset = updates[updates.length - 1].update_id + 1;
    pollOffset = offset;
    if (updates.length < 100) return;
  }
}

function listenForPaidReplies() {
  if (listening) return;
  listening = true;

  const shutdown = () => {
    stopPolling = true;
    pollController.abort();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  const loop = () => {
    if (stopPolling) return;
    pollOnce().finally(() => {
      if (!stopPolling) setTimeout(loop, 0);
    });
  };

  skipBacklog()
    .catch(async (error) => {
      if (stopPolling || error.name === "AbortError") return;
      if (isTelegramConflict(error)) {
        await waitForPollSlot(error);
        return;
      }
      if (String(error.message).toLowerCase().includes("webhook")) {
        await callTelegram("deleteWebhook", {}, TELEGRAM_TIMEOUT_MS).catch(() => {});
        return;
      }
      console.error("Telegram poll failed, will retry:", error.message);
      await delay(5000);
    })
    .finally(() => {
      if (!stopPolling) loop();
    });
}

export function startTelegramReminderJob() {
  if (!isTelegramConfigured()) {
    console.info("Telegram reminders: off (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set)");
    return;
  }
  console.info("Telegram reminders: on, checked every minute (India time)");
  check();
  setInterval(check, CHECK_INTERVAL_MS);
  listenForPaidReplies();
}
