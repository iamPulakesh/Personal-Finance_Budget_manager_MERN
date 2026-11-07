import request from "supertest";
import app from "../src/app.js";
import { Transaction } from "../src/models/Transaction.js";

export const API = "/api/v1";
export const TEST_MONTH = "2025-03";
export const OTHER_MONTH = "2025-04";

export const http = () => request(app);

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });

export async function registerUser(overrides = {}) {
  const credentials = {
    name: "Test User",
    email: "test@example.com",
    password: "password123",
    ...overrides,
  };
  const response = await http().post(`${API}/auth/register`).send(credentials);
  return { id: response.body.data.user.id, token: response.body.data.token };
}

export const buildTransaction = (overrides = {}) => ({
  type: "expense",
  amount: 50,
  category: "Food",
  description: "Lunch",
  date: `${TEST_MONTH}-15`,
  ...overrides,
});

// writes straight to the DB, skipping the API
export function seedTransactions(userId, transactions) {
  return Transaction.insertMany(
    transactions.map((transaction) => ({
      ...buildTransaction(transaction),
      user: userId,
      date: new Date(transaction.date ?? `${TEST_MONTH}-15`),
    })),
  );
}
