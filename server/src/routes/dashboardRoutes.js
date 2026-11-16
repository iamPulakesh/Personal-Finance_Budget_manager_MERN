// Endpoint for the monthly dashboard.

import { Router } from "express";
import * as dashboardController from "../controllers/dashboardController.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { getDashboardSchema } from "../validators/dashboardValidator.js";

const router = Router();

router.get("/", authenticate, validate(getDashboardSchema), dashboardController.get);

export default router;
