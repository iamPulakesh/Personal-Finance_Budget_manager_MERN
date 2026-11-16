// connects to MongoDB first, then starts the HTTP server.

import app from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";

try {
  await connectDb(env.MONGODB_URI);
  app.listen(env.PORT, () => {
    console.info(`API listening on http://localhost:${env.PORT}/api/v1`);
  });
} catch (error) {
  console.error("Failed to start the server:", error.message);
  process.exit(1);
}
