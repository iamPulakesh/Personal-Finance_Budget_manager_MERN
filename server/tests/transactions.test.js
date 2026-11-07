import { Transaction } from "../src/models/Transaction.js";
import {
  API,
  OTHER_MONTH,
  TEST_MONTH,
  bearer,
  buildTransaction,
  http,
  registerUser,
  seedTransactions,
} from "./helpers.js";

const createTransaction = (token, overrides) =>
  http().post(`${API}/transactions`).set(bearer(token)).send(buildTransaction(overrides));

describe("POST /transactions", () => {
  it("creates a transaction for the authenticated user", async () => {
    const { id, token } = await registerUser();

    const response = await createTransaction(token, { amount: 120.5, description: "Groceries" });

    expect(response.status).toBe(201);
    expect(response.body.data.transaction).toMatchObject({
      type: "expense",
      amount: 120.5,
      category: "Food",
      description: "Groceries",
      user: id,
    });
    expect(await Transaction.countDocuments({ user: id })).toBe(1);
  });

  it.each([
    ["a zero amount", { amount: 0 }, "amount"],
    ["a negative amount", { amount: -5 }, "amount"],
    ["more than two decimal places", { amount: 10.123 }, "amount"],
    ["a future date", { date: "2999-01-01" }, "date"],
    ["an impossible date", { date: "2025-02-30" }, "date"],
    ["an unknown category", { category: "Gadgets" }, "category"],
    ["an income category on an expense", { category: "Salary" }, "category"],
    ["an unknown type", { type: "transfer" }, "type"],
  ])("rejects %s", async (_label, overrides, field) => {
    const { token } = await registerUser();

    const response = await createTransaction(token, overrides);

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.field)).toContain(field);
  });
});

describe("GET /transactions", () => {
  it("returns only the user's own transactions, newest first", async () => {
    const owner = await registerUser();
    const other = await registerUser({ email: "other@example.com" });
    await seedTransactions(owner.id, [
      { description: "older", date: `${TEST_MONTH}-01` },
      { description: "newer", date: `${TEST_MONTH}-20` },
    ]);
    await seedTransactions(other.id, [{ description: "not mine" }]);

    const response = await http().get(`${API}/transactions`).set(bearer(owner.token));

    expect(response.status).toBe(200);
    expect(response.body.data.items.map((item) => item.description)).toEqual(["newer", "older"]);
  });

  it("filters by type, category and month", async () => {
    const { id, token } = await registerUser();
    await seedTransactions(id, [
      { description: "food", category: "Food" },
      { description: "rent", category: "Rent" },
      { description: "salary", type: "income", category: "Salary" },
      { description: "other month", date: `${OTHER_MONTH}-10` },
    ]);
    const list = (query) => http().get(`${API}/transactions`).query(query).set(bearer(token));
    const descriptions = (response) => response.body.data.items.map((item) => item.description);

    expect(descriptions(await list({ type: "income" }))).toEqual(["salary"]);
    expect(descriptions(await list({ category: "Rent" }))).toEqual(["rent"]);
    expect(descriptions(await list({ month: OTHER_MONTH }))).toEqual(["other month"]);
    expect(descriptions(await list({ month: TEST_MONTH, type: "expense" })).sort()).toEqual([
      "food",
      "rent",
    ]);
  });

  it("paginates and reports totals", async () => {
    const { id, token } = await registerUser();
    await seedTransactions(
      id,
      Array.from({ length: 5 }, (_, index) => ({ description: `item ${index}` })),
    );

    const response = await http()
      .get(`${API}/transactions`)
      .query({ page: 2, limit: 2 })
      .set(bearer(token));

    expect(response.body.data.items).toHaveLength(2);
    expect(response.body.data.pagination).toEqual({ page: 2, limit: 2, total: 5, totalPages: 3 });
  });

  it("rejects an invalid month filter", async () => {
    const { token } = await registerUser();

    const response = await http()
      .get(`${API}/transactions`)
      .query({ month: "2025-13" })
      .set(bearer(token));

    expect(response.status).toBe(400);
  });
});

describe("PUT /transactions/:id", () => {
  it("updates the user's own transaction", async () => {
    const { token } = await registerUser();
    const created = await createTransaction(token);
    const { id } = created.body.data.transaction;

    const response = await http()
      .put(`${API}/transactions/${id}`)
      .set(bearer(token))
      .send(buildTransaction({ amount: 75, category: "Transport" }));

    expect(response.status).toBe(200);
    expect(response.body.data.transaction).toMatchObject({ amount: 75, category: "Transport" });
  });

  it("returns 404 and changes nothing for another user's transaction", async () => {
    const owner = await registerUser();
    const intruder = await registerUser({ email: "intruder@example.com" });
    const created = await createTransaction(owner.token);
    const { id } = created.body.data.transaction;

    const response = await http()
      .put(`${API}/transactions/${id}`)
      .set(bearer(intruder.token))
      .send(buildTransaction({ amount: 1 }));

    expect(response.status).toBe(404);
    expect((await Transaction.findById(id)).amount).toBe(50);
  });

  it("rejects a malformed id", async () => {
    const { token } = await registerUser();

    const response = await http()
      .put(`${API}/transactions/not-an-id`)
      .set(bearer(token))
      .send(buildTransaction());

    expect(response.status).toBe(400);
  });
});

describe("DELETE /transactions/:id", () => {
  it("deletes the user's own transaction", async () => {
    const { token } = await registerUser();
    const created = await createTransaction(token);
    const { id } = created.body.data.transaction;

    const response = await http().delete(`${API}/transactions/${id}`).set(bearer(token));

    expect(response.status).toBe(200);
    expect(await Transaction.findById(id)).toBeNull();
  });

  it("returns 404 and keeps another user's transaction", async () => {
    const owner = await registerUser();
    const intruder = await registerUser({ email: "intruder@example.com" });
    const created = await createTransaction(owner.token);
    const { id } = created.body.data.transaction;

    const response = await http().delete(`${API}/transactions/${id}`).set(bearer(intruder.token));

    expect(response.status).toBe(404);
    expect(await Transaction.findById(id)).not.toBeNull();
  });
});
