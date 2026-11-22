// Monthly expense report: gathers a period's numbers, renders the PDF and emails it to the owner.

import { env } from "../config/env.js";
import {
  REPORT_CATCH_UP_DAYS,
  REPORT_MAX_LISTED_EXPENSES,
  REPORT_PERIOD_START_DAY,
  REPORT_SEND_HOUR,
  REPORT_TIME_ZONE,
  REPORT_TOP_EXPENSES,
} from "../constants/report.js";
import { MONGO_DUPLICATE_KEY_CODE } from "../constants/security.js";
import { TRANSACTION_TYPES } from "../constants/transactionTypes.js";
import { ReportLog } from "../models/ReportLog.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { roundMoney } from "../utils/money.js";
import {
  getLastCompletedPeriod,
  getNowIn,
  getPeriodContaining,
  getPreviousPeriod,
} from "../utils/reportPeriod.js";
import { sendEmail } from "./emailService.js";
import { formatPeriod, renderExpenseReportPdf } from "./expenseReportPdf.js";
import { buildListFilter } from "./transactionService.js";

const { INCOME, EXPENSE } = TRANSACTION_TYPES;

/** Only the account named in REPORT_EMAIL gets reports. */
export function isReportRecipient(email) {
  return Boolean(env.REPORT_EMAIL) && email.toLowerCase() === env.REPORT_EMAIL;
}

const sumAmounts = (filter) =>
  Transaction.aggregate([
    { $match: filter },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);

// everything the PDF shows for one period ({ from, to } as "YYYY-MM-DD")
async function gatherReportData(userId, period) {
  const periodFilter = buildListFilter(userId, period);
  const expenseFilter = { ...periodFilter, type: EXPENSE };
  const previousExpenseFilter = {
    ...buildListFilter(userId, getPreviousPeriod(period)),
    type: EXPENSE,
  };

  const [typeTotals, categoryRows, expenses, topExpenses, previousTotals] = await Promise.all([
    sumAmounts(periodFilter),
    Transaction.aggregate([
      { $match: expenseFilter },
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    // one extra row tells us whether the list was cut short
    Transaction.find(expenseFilter)
      .sort({ date: 1, _id: 1 })
      .limit(REPORT_MAX_LISTED_EXPENSES + 1)
      .lean(),
    Transaction.find(expenseFilter)
      .sort({ amount: -1, date: -1 })
      .limit(REPORT_TOP_EXPENSES)
      .lean(),
    sumAmounts(previousExpenseFilter),
  ]);

  const totalOf = (rows, type) => roundMoney(rows.find(({ _id }) => _id === type)?.total ?? 0);
  const income = totalOf(typeTotals, INCOME);
  const expense = totalOf(typeTotals, EXPENSE);

  return {
    period,
    totals: { income, expense, balance: roundMoney(income - expense) },
    previousExpense: totalOf(previousTotals, EXPENSE),
    expenseCount: categoryRows.reduce((sum, { count }) => sum + count, 0),
    byCategory: categoryRows.map(({ _id, total, count }) => ({
      category: _id,
      total: roundMoney(total),
      count,
      share: expense > 0 ? total / expense : 0,
    })),
    topExpenses,
    expenses: expenses.slice(0, REPORT_MAX_LISTED_EXPENSES),
    isListTruncated: expenses.length > REPORT_MAX_LISTED_EXPENSES,
  };
}

function buildEmailBody({ userName, period, totals, byCategory, expenseCount }, periodLabel) {
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
  const topCategory = byCategory[0];
  const lines = [
    `Hi ${userName},`,
    `Here is your expense report for ${periodLabel}.`,
    expenseCount === 0
      ? "No expenses were recorded in this period."
      : `You spent ${money.format(totals.expense)} across ${expenseCount} expense${expenseCount === 1 ? "" : "s"}` +
        (topCategory
          ? `; the most went on ${topCategory.category} (${money.format(topCategory.total)}).`
          : "."),
    "The full report is attached as a PDF.",
  ];
  // names are letters and spaces only, so they are safe to put in HTML as they are
  return {
    text: lines.join("\n\n"),
    html: lines.map((line) => `<p>${line}</p>`).join(""),
    filename: `expense-report-${period.from}-to-${period.to}.pdf`,
  };
}

async function sendReport(user, period, { isPartial = false } = {}) {
  const report = {
    ...(await gatherReportData(user.id, period)),
    userName: user.name,
    generatedAt: new Date(),
    isPartial,
  };
  const pdf = await renderExpenseReportPdf(report);
  const periodLabel = formatPeriod(period) + (isPartial ? " (so far)" : "");
  const { text, html, filename } = buildEmailBody(report, periodLabel);

  await sendEmail({
    to: user.email,
    subject: `Your expense report: ${periodLabel}`,
    text,
    html,
    attachments: [{ filename, content: pdf }],
  });
}

/**
 * Called every hour by the job. On the 7th from 8 AM (India time), or a few days later if
 * the server was restarting then, emails the report for the period that just ended, once.
 */
export async function sendMonthlyReportIfDue(now = new Date()) {
  if (!env.REPORT_EMAIL) return;

  const { day, hour } = getNowIn(REPORT_TIME_ZONE, now);
  const daysLate = Number(day.slice(8)) - REPORT_PERIOD_START_DAY;
  if (daysLate < 0 || daysLate >= REPORT_CATCH_UP_DAYS) return;
  if (daysLate === 0 && hour < REPORT_SEND_HOUR) return;

  const user = await User.findOne({ email: env.REPORT_EMAIL });
  if (!user) {
    console.error("Monthly report skipped: no account has the REPORT_EMAIL address");
    return;
  }

  const period = getLastCompletedPeriod(day);
  const claim = { recipient: user.email, periodStart: period.from };

  // claim the period before sending, so two servers running at once (during a deploy) can't both send
  await ReportLog.init();
  try {
    await ReportLog.create(claim);
  } catch (error) {
    if (error.code === MONGO_DUPLICATE_KEY_CODE) return; // already sent
    throw error;
  }

  try {
    await sendReport(user, period);
    console.info(`Monthly report sent for ${period.from} to ${period.to}`);
  } catch (error) {
    // give the claim back so the next hourly check tries again
    await ReportLog.deleteOne(claim);
    throw error;
  }
}

/** The "Email report now" button: the current period up to today, sent straight away. */
export async function sendReportNow(userId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized("Account no longer exists");
  if (!isReportRecipient(user.email)) {
    throw ApiError.forbidden("Email reports are only set up for the owner's account");
  }

  const { day } = getNowIn(REPORT_TIME_ZONE);
  const period = { from: getPeriodContaining(day).from, to: day };
  await sendReport(user, period, { isPartial: true });

  return { period, sentTo: user.email };
}
