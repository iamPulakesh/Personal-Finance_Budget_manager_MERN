import { MongoMemoryServer } from "mongodb-memory-server";

// one in-memory MongoDB shared by all test files
export default async function globalSetup() {
  const mongod = await MongoMemoryServer.create();

  globalThis.__MONGOD__ = mongod;
  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = mongod.getUri();
  process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters-long";
}
