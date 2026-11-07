import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.js";
import { API, bearer, http, registerUser } from "./helpers.js";

const credentials = { name: "Asha Rao", email: "asha@example.com", password: "password123" };

describe("POST /auth/register", () => {
  it("creates an account, returns a token and never exposes the password", async () => {
    const response = await http().post(`${API}/auth/register`).send(credentials);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user).toEqual({
      id: expect.any(String),
      name: "Asha Rao",
      email: "asha@example.com",
    });
  });

  it("stores a bcrypt hash instead of the plain password", async () => {
    await http().post(`${API}/auth/register`).send(credentials);

    const stored = await User.findOne({ email: credentials.email }).select("+password");

    expect(stored.password).not.toBe(credentials.password);
    expect(stored.password).toMatch(/^\$2[aby]\$/);
  });

  it("rejects a duplicate email regardless of letter case", async () => {
    await http().post(`${API}/auth/register`).send(credentials);

    const response = await http()
      .post(`${API}/auth/register`)
      .send({ ...credentials, email: "ASHA@Example.com" });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it("rejects a short password and an invalid email with field errors", async () => {
    const response = await http()
      .post(`${API}/auth/register`)
      .send({ name: "Asha", email: "not-an-email", password: "short" });

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.field).sort()).toEqual(["email", "password"]);
  });
});

describe("POST /auth/login", () => {
  beforeEach(() => registerUser(credentials));

  it("returns a token for valid credentials", async () => {
    const response = await http()
      .post(`${API}/auth/login`)
      .send({ email: credentials.email, password: credentials.password });

    expect(response.status).toBe(200);
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  it("gives the same error for a wrong password and an unknown email", async () => {
    const wrongPassword = await http()
      .post(`${API}/auth/login`)
      .send({ email: credentials.email, password: "wrong-password" });
    const unknownEmail = await http()
      .post(`${API}/auth/login`)
      .send({ email: "nobody@example.com", password: "password123" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });
});

describe("authentication guard", () => {
  it("returns the current user for a valid token", async () => {
    const { token } = await registerUser(credentials);

    const response = await http().get(`${API}/auth/me`).set(bearer(token));

    expect(response.status).toBe(200);
    expect(response.body.data.user.email).toBe(credentials.email);
  });

  it("rejects requests without a token", async () => {
    const response = await http().get(`${API}/transactions`);

    expect(response.status).toBe(401);
  });

  it("rejects a malformed token", async () => {
    const response = await http().get(`${API}/transactions`).set(bearer("not.a.jwt"));

    expect(response.status).toBe(401);
  });

  it("rejects an expired token", async () => {
    const { id } = await registerUser(credentials);
    const expired = jwt.sign({}, env.JWT_SECRET, { subject: id, expiresIn: -10 });

    const response = await http().get(`${API}/auth/me`).set(bearer(expired));

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/expired/i);
  });
});
