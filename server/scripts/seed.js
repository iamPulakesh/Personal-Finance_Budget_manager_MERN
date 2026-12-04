// Fills the database with a demo account and three months of sample data.

import { connectDb, disconnectDb } from "../src/config/db.js";
import { env } from "../src/config/env.js";
import { Budget } from "../src/models/Budget.js";
import { Reminder } from "../src/models/Reminder.js";
import { Transaction } from "../src/models/Transaction.js";
import { User } from "../src/models/User.js";
import { register } from "../src/services/authService.js";

const DEMO_USER = { name: "Demo User", email: "demo@example.com", password: "Demo@1234" };
const MONTHS_TO_SEED = 3;

// type, category, amount, description, day
const MONTHLY_TRANSACTIONS = [
  ["income", "Salary", 60000, "Monthly salary", 1],
  ["expense", "Rent", 15000, "House rent", 2],
  ["expense", "Food", 850, "Groceries", 4],
  ["expense", "Utilities", 2400, "Electricity and internet", 5],
  ["expense", "Transport", 450, "Metro card recharge", 6],
  ["expense", "Entertainment", 1500, "Movie night", 9],
  ["expense", "Food", 1200, "Dinner out", 12],
  ["expense", "Health", 700, "Pharmacy", 14],
  ["expense", "Transport", 900, "Cab rides", 15],
  ["expense", "Food", 640, "Groceries", 18],
  ["expense", "Entertainment", 1299, "Streaming and games", 20],
  ["income", "Other", 3500, "Freelance project", 22],
  ["expense", "Other", 600, "Gift", 25],
];

const MONTHLY_BUDGETS = [
  { category: "Food", limit: 3000 },
  { category: "Rent", limit: 15000 },
  { category: "Utilities", limit: 3000 },
  { category: "Transport", limit: 3000 },
  { category: "Entertainment", limit: 2500 },
  { category: "Health", limit: 2000 },
];

function buildMonthlyData(userId, monthsAgo, now) {
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1));
  const year = target.getUTCFullYear();
  const monthIndex = target.getUTCMonth();
  const isCurrentMonth = monthsAgo === 0;

  const transactions = MONTHLY_TRANSACTIONS.map(([type, category, amount, description, day]) => ({
    user: userId,
    type,
    category,
    amount,
    description,
    // current month: days after today fall back to today
    date: new Date(
      Date.UTC(year, monthIndex, isCurrentMonth ? Math.min(day, now.getUTCDate()) : day),
    ),
  }));

  const month = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const budgets = MONTHLY_BUDGETS.map((budget) => ({ ...budget, user: userId, month }));

  return { transactions, budgets };
}

async function seed() {
  await connectDb(env.MONGODB_URI);

  const existing = await User.findOne({ email: DEMO_USER.email });
  if (existing) {
    await Promise.all([
      Transaction.deleteMany({ user: existing.id }),
      Budget.deleteMany({ user: existing.id }),
      Reminder.deleteMany({ user: existing.id }),
      existing.deleteOne(),
    ]);
  }

  const {
    user: { id: userId },
  } = await register(DEMO_USER);

  const now = new Date();
  const months = Array.from({ length: MONTHS_TO_SEED }, (_, monthsAgo) =>
    buildMonthlyData(userId, monthsAgo, now),
  );
  await Transaction.insertMany(months.flatMap(({ transactions }) => transactions));
  await Budget.insertMany(months.flatMap(({ budgets }) => budgets));

  const dueIn = (days) => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days));
  };
  await Reminder.insertMany([
    {
      user: userId,
      title: "House rent",
      amount: 15000,
      category: "Rent",
      dueDate: dueIn(3),
      notifyTime: "09:00",
      note: "Transfer before the due date",
      repeats: "monthly",
    },
    {
      user: userId,
      title: "Electricity bill",
      amount: 2400,
      category: "Utilities",
      dueDate: dueIn(-1),
      notifyTime: "18:00",
      note: "",
      repeats: "monthly",
    },
    {
      user: userId,
      title: "Internet",
      amount: 799,
      category: "Utilities",
      dueDate: dueIn(12),
      notifyTime: "10:30",
      note: "Auto-debit",
      repeats: "none",
    },
  ]);

  console.info(`Seeded demo account: ${DEMO_USER.email} / ${DEMO_USER.password}`);
}

try {
  await seed();
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}
