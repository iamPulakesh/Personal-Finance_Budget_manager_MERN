// Draws the expense report PDF: totals, spending by category, biggest expenses and the full list.

import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";

// the app's own font; unlike PDF's built-in fonts it has the ₹ sign
const fontPath = (file) => fileURLToPath(new URL(`../../assets/fonts/${file}`, import.meta.url));
const FONTS = {
  regular: fontPath("IBMPlexSans-Regular.woff"),
  semibold: fontPath("IBMPlexSans-SemiBold.woff"),
};

const COLORS = {
  text: "#1a1b1e",
  muted: "#6b7078",
  faint: "#9aa0a8",
  border: "#e3e5e8",
  stripe: "#f6f7f8",
  track: "#eceef1",
  income: "#1f9d4a",
  expense: "#d64545",
};
// same palette as the app's charts
const CATEGORY_COLORS = [
  "#2dd4bf",
  "#60a5fa",
  "#a78bfa",
  "#fbbf24",
  "#f472b6",
  "#fb923c",
  "#94a3b8",
  "#a3e635",
  "#d6a77a",
  "#e879f9",
];

const MARGIN = 48;
const FOOTER_SPACE = 32;
const ROW_HEIGHT = 22;

const moneyFormat = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const dayFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const timestampFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const formatMoney = (value) => moneyFormat.format(value);
// days are "YYYY-MM-DD" strings or stored dates (UTC midnight)
const formatDay = (day) =>
  dayFormat.format(typeof day === "string" ? new Date(`${day}T00:00Z`) : day);
export const formatPeriod = ({ from, to }) => `${formatDay(from)} – ${formatDay(to)}`;

// ---------- small drawing helpers ----------

const contentWidth = (doc) => doc.page.width - MARGIN * 2;
const contentBottom = (doc) => doc.page.height - MARGIN - FOOTER_SPACE;

// shortens text with "…" so it fits on one line
function fitText(doc, text, maxWidth) {
  if (doc.widthOfString(text) <= maxWidth) return text;
  let end = text.length;
  while (end > 0 && doc.widthOfString(`${text.slice(0, end)}…`) > maxWidth) end -= 1;
  return `${text.slice(0, end).trimEnd()}…`;
}

function cell(doc, text, x, y, width, options = {}) {
  const { font = "regular", size = 9.5, color = COLORS.text, align = "left" } = options;
  doc.font(font).fontSize(size).fillColor(color);
  doc.text(fitText(doc, String(text), width), x, y, { width, align, lineBreak: false });
}

// big numbers shrink until they fit their box
function fitFontSize(doc, text, maxWidth, size) {
  let fitted = size;
  doc.font("semibold");
  while (fitted > 8 && doc.fontSize(fitted).widthOfString(text) > maxWidth) fitted -= 0.5;
  return fitted;
}

function hLine(doc, y, color = COLORS.border) {
  doc
    .moveTo(MARGIN, y)
    .lineTo(MARGIN + contentWidth(doc), y)
    .lineWidth(0.75)
    .strokeColor(color)
    .stroke();
}

// starts a new page when the next block won't fit; returns the y to draw at
function ensureSpace(doc, y, needed, onNewPage) {
  if (y + needed <= contentBottom(doc)) return y;
  doc.addPage();
  return onNewPage ? onNewPage(MARGIN) : MARGIN;
}

// ---------- sections ----------

function drawHeader(doc, report) {
  const width = contentWidth(doc);
  doc.font("regular").fontSize(11).fillColor(COLORS.text);
  doc.text("Finance", MARGIN, MARGIN, { continued: true }).font("semibold").text("Manager");
  cell(doc, `Generated ${timestampFormat.format(report.generatedAt)}`, MARGIN, MARGIN + 2, width, {
    size: 8.5,
    color: COLORS.muted,
    align: "right",
  });

  let y = MARGIN + 34;
  doc.font("semibold").fontSize(24).fillColor(COLORS.text).text("Expense report", MARGIN, y);
  y += 34;
  const periodLabel = formatPeriod(report.period) + (report.isPartial ? "  ·  so far" : "");
  cell(doc, periodLabel, MARGIN, y, width, { size: 12, font: "semibold", color: COLORS.muted });
  y += 18;
  cell(doc, `Prepared for ${report.userName}`, MARGIN, y, width, {
    size: 9.5,
    color: COLORS.muted,
  });
  y += 24;
  hLine(doc, y);
  return y + 18;
}

function describeChange({ totals, previousExpense }) {
  if (previousExpense <= 0)
    return { value: "—", color: COLORS.muted, note: "No expenses last period" };

  const change = ((totals.expense - previousExpense) / previousExpense) * 100;
  const note = `Last period: ${formatMoney(previousExpense)}`;
  if (Math.abs(change) < 0.05) return { value: "No change", color: COLORS.muted, note };
  // spending more is bad news, so up is red
  return change > 0
    ? { value: `↑ ${change.toFixed(1)}%`, color: COLORS.expense, note }
    : { value: `↓ ${Math.abs(change).toFixed(1)}%`, color: COLORS.income, note };
}

function drawSummary(doc, report, top) {
  const { totals } = report;
  const change = describeChange(report);
  const cards = [
    { label: "Income", value: formatMoney(totals.income), color: COLORS.income },
    { label: "Expenses", value: formatMoney(totals.expense), color: COLORS.expense },
    {
      label: "Net balance",
      value: formatMoney(totals.balance),
      color: totals.balance < 0 ? COLORS.expense : COLORS.income,
    },
    { label: "Spending vs last period", ...change },
  ];

  const gap = 10;
  const cardWidth = (contentWidth(doc) - gap * (cards.length - 1)) / cards.length;
  const cardHeight = 64;
  const innerWidth = cardWidth - 20;

  cards.forEach(({ label, value, color, note }, index) => {
    const x = MARGIN + index * (cardWidth + gap);
    doc.roundedRect(x, top, cardWidth, cardHeight, 6).lineWidth(0.75).strokeColor(COLORS.border);
    doc.stroke();
    cell(doc, label, x + 10, top + 10, innerWidth, { size: 8.5, color: COLORS.muted });
    const size = fitFontSize(doc, value, innerWidth, 14);
    cell(doc, value, x + 10, top + 25, innerWidth, { font: "semibold", size, color });
    if (note) cell(doc, note, x + 10, top + 46, innerWidth, { size: 7.5, color: COLORS.faint });
  });

  const categoryCount = report.byCategory.length;
  const countLine =
    report.expenseCount === 0
      ? "No expenses were recorded in this period."
      : `${report.expenseCount} expense${report.expenseCount === 1 ? "" : "s"} across ` +
        `${categoryCount} categor${categoryCount === 1 ? "y" : "ies"}.`;
  cell(doc, countLine, MARGIN, top + cardHeight + 12, contentWidth(doc), {
    size: 9.5,
    color: COLORS.muted,
  });
  return top + cardHeight + 40;
}

function drawSectionTitle(doc, title, y) {
  // keep a title together with at least a couple of rows
  const top = ensureSpace(doc, y, 90);
  doc.font("semibold").fontSize(13).fillColor(COLORS.text).text(title, MARGIN, top);
  return top + 24;
}

function drawTableHeader(doc, columns, y) {
  for (const { label, x, width, align } of columns) {
    cell(doc, label, MARGIN + x, y, width, { size: 8.5, color: COLORS.muted, align });
  }
  hLine(doc, y + 15);
  return y + 21;
}

// category | count | share bar + % | amount
const CATEGORY_COLUMNS = [
  { label: "Category", x: 0, width: 175 },
  { label: "Expenses", x: 180, width: 55, align: "right" },
  { label: "Share", x: 255, width: 160 },
  { label: "Amount", x: 415, width: 84, align: "right" },
];

function drawCategories(doc, report, startY) {
  let y = drawSectionTitle(doc, "Spending by category", startY);

  if (report.byCategory.length === 0) {
    cell(doc, "Nothing to show: no expenses in this period.", MARGIN, y, contentWidth(doc), {
      color: COLORS.muted,
    });
    return y + 30;
  }

  const redrawHeader = (top) => drawTableHeader(doc, CATEGORY_COLUMNS, top);
  y = redrawHeader(y);

  report.byCategory.forEach(({ category, total, count, share }, index) => {
    y = ensureSpace(doc, y, ROW_HEIGHT, redrawHeader);
    const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
    const textY = y + 5;

    doc
      .roundedRect(MARGIN, textY + 2, 8, 8, 2)
      .fillColor(color)
      .fill();
    cell(doc, category, MARGIN + 14, textY, 161);
    cell(doc, count, MARGIN + 180, textY, 55, { align: "right", color: COLORS.muted });

    const barX = MARGIN + 255;
    const barWidth = 115;
    doc
      .roundedRect(barX, textY + 3.5, barWidth, 6, 3)
      .fillColor(COLORS.track)
      .fill();
    if (share > 0) {
      doc
        .roundedRect(barX, textY + 3.5, Math.max(6, barWidth * share), 6, 3)
        .fillColor(color)
        .fill();
    }
    cell(doc, `${(share * 100).toFixed(1)}%`, barX + barWidth + 6, textY, 39, {
      align: "right",
      color: COLORS.muted,
    });
    cell(doc, formatMoney(total), MARGIN + 415, textY, 84, { align: "right", font: "semibold" });

    hLine(doc, y + ROW_HEIGHT);
    y += ROW_HEIGHT;
  });
  return y + 30;
}

// date | description | category | amount
const EXPENSE_COLUMNS = [
  { label: "Date", x: 0, width: 75 },
  { label: "Description", x: 80, width: 215 },
  { label: "Category", x: 300, width: 110 },
  { label: "Amount", x: 415, width: 84, align: "right" },
];

function drawExpenseRows(doc, title, expenses, startY, { striped = false } = {}) {
  let y = drawSectionTitle(doc, title, startY);
  const redrawHeader = (top) => drawTableHeader(doc, EXPENSE_COLUMNS, top);
  y = redrawHeader(y);

  expenses.forEach((expense, index) => {
    y = ensureSpace(doc, y, ROW_HEIGHT, redrawHeader);
    if (striped && index % 2 === 1) {
      doc.rect(MARGIN, y, contentWidth(doc), ROW_HEIGHT).fillColor(COLORS.stripe).fill();
    }
    const textY = y + 5;
    cell(doc, formatDay(expense.date), MARGIN, textY, 75, { color: COLORS.muted });
    cell(doc, expense.description || "—", MARGIN + 80, textY, 215, {
      color: expense.description ? COLORS.text : COLORS.faint,
    });
    cell(doc, expense.category, MARGIN + 300, textY, 110, { color: COLORS.muted });
    cell(doc, formatMoney(expense.amount), MARGIN + 415, textY, 84, {
      align: "right",
      font: "semibold",
      color: COLORS.expense,
    });
    y += ROW_HEIGHT;
  });

  hLine(doc, y);
  return y + 30;
}

function drawFooters(doc, report) {
  const { start, count } = doc.bufferedPageRange();
  for (let index = start; index < start + count; index += 1) {
    doc.switchToPage(index);
    // the footer sits in the bottom margin; without this pdfkit would start a new page
    const { bottom } = doc.page.margins;
    doc.page.margins.bottom = 0;

    const y = doc.page.height - MARGIN + 8;
    const width = contentWidth(doc);
    hLine(doc, y - 10);
    cell(
      doc,
      `FinanceManager  ·  Expense report  ·  ${formatPeriod(report.period)}`,
      MARGIN,
      y,
      width,
      {
        size: 8,
        color: COLORS.faint,
      },
    );
    cell(doc, `Page ${index - start + 1} of ${count}`, MARGIN, y, width, {
      size: 8,
      color: COLORS.faint,
      align: "right",
    });

    doc.page.margins.bottom = bottom;
  }
}

/** Builds the PDF in memory and resolves with its bytes. */
export function renderExpenseReportPdf(report) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: MARGIN,
      bufferPages: true,
      info: {
        Title: `Expense report ${formatPeriod(report.period)}`,
        Author: "FinanceManager",
      },
    });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      doc.registerFont("regular", FONTS.regular);
      doc.registerFont("semibold", FONTS.semibold);

      let y = drawHeader(doc, report);
      y = drawSummary(doc, report, y);
      y = drawCategories(doc, report, y);

      if (report.expenses.length > 0) {
        y = drawExpenseRows(doc, "Biggest expenses", report.topExpenses, y);
        const listTitle = report.isListTruncated
          ? `All expenses (first ${report.expenses.length} of ${report.expenseCount})`
          : `All expenses (${report.expenseCount})`;
        drawExpenseRows(doc, listTitle, report.expenses, y, { striped: true });
      }

      drawFooters(doc, report);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
