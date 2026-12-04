// Reminder endpoints; all of them require login.

import { Router } from "express";
import * as reminderController from "../controllers/reminderController.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  createReminderSchema,
  listRemindersSchema,
  reminderIdSchema,
  updateReminderSchema,
} from "../validators/reminderValidator.js";

const router = Router();

router.use(authenticate);

router.get("/", validate(listRemindersSchema), reminderController.list);
router.post("/", validate(createReminderSchema), reminderController.create);
router.post("/:id/pay", validate(reminderIdSchema), reminderController.pay);
router.put("/:id", validate(updateReminderSchema), reminderController.update);
router.delete("/:id", validate(reminderIdSchema), reminderController.remove);

export default router;
