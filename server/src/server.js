// connects to MongoDB first, then starts the HTTP server and the monthly report job.

import app from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { startMonthlyReportJob } from "./jobs/monthlyReportJob.js";

try {
  await connectDb(env.MONGODB_URI);
  app.listen(env.PORT, () => {
    console.info(`API listening on http://localhost:${env.PORT}/api/v1`);
  });
  startMonthlyReportJob();
} catch (error) {
  console.error("Failed to start the server:", error.message);
  process.exit(1);
}
