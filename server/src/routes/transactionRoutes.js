// Transaction endpoints; all of them require login.

import { Router } from "express";
import * as transactionController from "../controllers/transactionController.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  createTransactionSchema,
  deleteTransactionSchema,
  listTransactionsSchema,
  transactionSummarySchema,
  updateTransactionSchema,
} from "../validators/transactionValidator.js";

const router = Router();

router.use(authenticate);

router.get("/", validate(listTransactionsSchema), transactionController.list);
router.get("/summary", validate(transactionSummarySchema), transactionController.summary);
router.post("/", validate(createTransactionSchema), transactionController.create);
router.put("/:id", validate(updateTransactionSchema), transactionController.update);
router.delete("/:id", validate(deleteTransactionSchema), transactionController.remove);

export default router;
