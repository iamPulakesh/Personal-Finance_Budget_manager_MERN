import {
  API,
  OTHER_MONTH,
  TEST_MONTH,
  bearer,
  http,
  registerUser,
  seedTransactions,
} from "./helpers.js";

const getDashboard = (token, month = TEST_MONTH) =>
  http().get(`${API}/dashboard`).query({ month }).set(bearer(token));

describe("GET /dashboard", () => {
  it("aggregates totals and expenses by category for the selected month only", async () => {
    const { id, token } = await registerUser();
    await seedTransactions(id, [
      { type: "income", category: "Salary", amount: 5000 },
      { type: "expense", category: "Food", amount: 200 },
      { type: "expense", category: "Food", amount: 100 },
      { type: "expense", category: "Rent", amount: 1500 },
      { type: "expense", category: "Food", amount: 999, date: `${OTHER_MONTH}-01` },
      { type: "expense", category: "Food", amount: 1, date: "2025-02-28" },
    ]);

    const response = await getDashboard(token);

    expect(response.status).toBe(200);
    expect(response.body.data.totals).toEqual({ income: 5000, expense: 1800, balance: 3200 });
    expect(response.body.data.expenseByCategory).toEqual([
      { category: "Rent", total: 1500 },
      { category: "Food", total: 300 },
    ]);
  });

  it("includes the budget progress for the month", async () => {
    const { id, token } = await registerUser();
    await http()
      .put(`${API}/budgets`)
      .set(bearer(token))
      .send({ category: "Food", month: TEST_MONTH, limit: 400 });
    await seedTransactions(id, [{ category: "Food", amount: 360 }]);

    const response = await getDashboard(token);

    expect(response.body.data.budgets).toEqual([
      expect.objectContaining({ category: "Food", limit: 400, spent: 360, status: "warning" }),
    ]);
  });

  it("never mixes in another user's data", async () => {
    const owner = await registerUser();
    const other = await registerUser({ email: "other@example.com" });
    await seedTransactions(owner.id, [{ type: "income", category: "Salary", amount: 1000 }]);
    await seedTransactions(other.id, [{ type: "income", category: "Salary", amount: 7000 }]);

    const response = await getDashboard(owner.token);

    expect(response.body.data.totals.income).toBe(1000);
  });

  it("returns zeros for a month without transactions", async () => {
    const { token } = await registerUser();

    const response = await getDashboard(token);

    expect(response.body.data).toMatchObject({
      totals: { income: 0, expense: 0, balance: 0 },
      expenseByCategory: [],
      budgets: [],
    });
  });

  it("avoids floating point drift when summing cents", async () => {
    const { id, token } = await registerUser();
    await seedTransactions(id, [
      { type: "income", category: "Salary", amount: 0.3 },
      { type: "expense", amount: 0.1 },
      { type: "expense", amount: 0.2 },
    ]);

    const response = await getDashboard(token);

    expect(response.body.data.totals).toEqual({ income: 0.3, expense: 0.3, balance: 0 });
  });

  it("requires authentication and a valid month", async () => {
    const { token } = await registerUser();

    const unauthenticated = await http().get(`${API}/dashboard`).query({ month: TEST_MONTH });
    const invalidMonth = await getDashboard(token, "March");

    expect(unauthenticated.status).toBe(401);
    expect(invalidMonth.status).toBe(400);
  });
});
