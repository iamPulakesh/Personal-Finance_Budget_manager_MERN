import { Router } from "express";
import * as budgetController from "../controllers/budgetController.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { listBudgetsSchema, upsertBudgetSchema } from "../validators/budgetValidator.js";

const router = Router();

router.use(authenticate);

router.get("/", validate(listBudgetsSchema), budgetController.list);
router.put("/", validate(upsertBudgetSchema), budgetController.upsert);

export default router;
