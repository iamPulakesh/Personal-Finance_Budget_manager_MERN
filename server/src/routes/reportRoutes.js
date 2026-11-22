// Report endpoint: email the expense report now (owner only, rate limited).

import { Router } from "express";
import * as reportController from "../controllers/reportController.js";
import { authenticate } from "../middlewares/auth.js";
import { reportRateLimiter } from "../middlewares/rateLimiter.js";

const router = Router();

router.post("/send-now", authenticate, reportRateLimiter, reportController.sendNow);

export default router;
