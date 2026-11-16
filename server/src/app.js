// Builds the Express app: global middleware, the /api/v1 routes, then 404 and error handling.

import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import routes from "./routes/index.js";

const app = express();

// one proxy hop (Render) in front of the app: use the real client IP for rate limiting
app.set("trust proxy", 1);

app.use(requestLogger);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json());

app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
