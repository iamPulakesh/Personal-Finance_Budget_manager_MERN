// Budget endpoints; all of them require login.

import { Router } from "express";
import * as budgetController from "../controllers/budgetController.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  deleteBudgetSchema,
  listBudgetsSchema,
  upsertBudgetSchema,
} from "../validators/budgetValidator.js";

const router = Router();

router.use(authenticate);

router.get("/", validate(listBudgetsSchema), budgetController.list);
router.put("/", validate(upsertBudgetSchema), budgetController.upsert);
router.delete("/:id", validate(deleteBudgetSchema), budgetController.remove);

export default router;
