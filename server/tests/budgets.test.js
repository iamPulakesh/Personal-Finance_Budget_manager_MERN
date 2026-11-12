import { Budget } from "../src/models/Budget.js";
import { Transaction } from "../src/models/Transaction.js";
import {
  API,
  OTHER_MONTH,
  TEST_MONTH,
  bearer,
  http,
  registerUser,
  seedTransactions,
} from "./helpers.js";

const saveBudget = (token, body) =>
  http()
    .put(`${API}/budgets`)
    .set(bearer(token))
    .send({ category: "Food", month: TEST_MONTH, limit: 500, ...body });

describe("PUT /budgets", () => {
  it("creates a budget and then updates the same one instead of duplicating it", async () => {
    const { id, token } = await registerUser();

    const created = await saveBudget(token, { limit: 500 });
    const updated = await saveBudget(token, { limit: 800 });

    expect(created.status).toBe(200);
    expect(updated.body.data.budget.limit).toBe(800);
    expect(updated.body.data.budget.id).toBe(created.body.data.budget.id);
    expect(await Budget.countDocuments({ user: id })).toBe(1);
  });

  it("keeps separate budgets per category and per month", async () => {
    const { id, token } = await registerUser();

    await saveBudget(token);
    await saveBudget(token, { category: "Rent" });
    await saveBudget(token, { month: OTHER_MONTH });

    expect(await Budget.countDocuments({ user: id })).toBe(3);
  });

  it.each([
    ["an income category", { category: "Salary" }, "category"],
    ["a zero limit", { limit: 0 }, "limit"],
    ["a negative limit", { limit: -10 }, "limit"],
    ["an invalid month", { month: "2025-3" }, "month"],
  ])("rejects %s", async (_label, overrides, field) => {
    const { token } = await registerUser();

    const response = await saveBudget(token, overrides);

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.field)).toContain(field);
  });
});

describe("GET /budgets", () => {
  it("reports spent amount, percent used and status for each budget", async () => {
    const { id, token } = await registerUser();
    await saveBudget(token, { category: "Food", limit: 1000 });
    await saveBudget(token, { category: "Rent", limit: 1000 });
    await saveBudget(token, { category: "Health", limit: 1000 });
    await saveBudget(token, { category: "Transport", limit: 1000 });
    await seedTransactions(id, [
      { category: "Food", amount: 300 },
      { category: "Rent", amount: 850 },
      { category: "Health", amount: 1000 },
      { category: "Transport", amount: 200, date: `${OTHER_MONTH}-02` },
      { category: "Salary", type: "income", amount: 9999 },
    ]);

    const response = await http()
      .get(`${API}/budgets`)
      .query({ month: TEST_MONTH })
      .set(bearer(token));

    const byCategory = Object.fromEntries(
      response.body.data.budgets.map((budget) => [budget.category, budget]),
    );
    expect(byCategory.Food).toMatchObject({ spent: 300, percentUsed: 30, status: "ok" });
    expect(byCategory.Rent).toMatchObject({ spent: 850, percentUsed: 85, status: "warning" });
    expect(byCategory.Health).toMatchObject({ spent: 1000, percentUsed: 100, status: "exceeded" });
    expect(byCategory.Transport).toMatchObject({ spent: 0, status: "ok" });
  });

  it("only returns the requesting user's budgets", async () => {
    const owner = await registerUser();
    const other = await registerUser({ email: "other@example.com" });
    await saveBudget(owner.token);

    const response = await http()
      .get(`${API}/budgets`)
      .query({ month: TEST_MONTH })
      .set(bearer(other.token));

    expect(response.body.data.budgets).toEqual([]);
  });

  it("requires a month", async () => {
    const { token } = await registerUser();

    const response = await http().get(`${API}/budgets`).set(bearer(token));

    expect(response.status).toBe(400);
  });
});

describe("DELETE /budgets/:id", () => {
  it("deletes the user's own budget and keeps its transactions", async () => {
    const { id: userId, token } = await registerUser();
    const created = await saveBudget(token);
    const { id } = created.body.data.budget;
    await seedTransactions(userId, [{ category: "Food", amount: 100 }]);

    const response = await http().delete(`${API}/budgets/${id}`).set(bearer(token));

    expect(response.status).toBe(200);
    expect(await Budget.findById(id)).toBeNull();
    expect(await Transaction.countDocuments({ user: userId })).toBe(1);
  });

  it("returns 404 and keeps another user's budget", async () => {
    const owner = await registerUser();
    const intruder = await registerUser({ email: "intruder@example.com" });
    const created = await saveBudget(owner.token);
    const { id } = created.body.data.budget;

    const response = await http().delete(`${API}/budgets/${id}`).set(bearer(intruder.token));

    expect(response.status).toBe(404);
    expect(await Budget.findById(id)).not.toBeNull();
  });

  it("rejects a malformed id", async () => {
    const { token } = await registerUser();

    const response = await http().delete(`${API}/budgets/not-an-id`).set(bearer(token));

    expect(response.status).toBe(400);
  });
});
