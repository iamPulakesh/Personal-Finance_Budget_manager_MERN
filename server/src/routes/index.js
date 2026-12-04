// Mounts every resource router under /api/v1, plus the public health check.

import { Router } from "express";
import authRoutes from "./authRoutes.js";
import budgetRoutes from "./budgetRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import reminderRoutes from "./reminderRoutes.js";
import reportRoutes from "./reportRoutes.js";
import transactionRoutes from "./transactionRoutes.js";

const router = Router();

// public keep-alive / uptime check
router.get("/health", (_req, res) => res.json({ status: "ok" }));

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/transactions", transactionRoutes);
router.use("/budgets", budgetRoutes);
router.use("/reminders", reminderRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/reports", reportRoutes);

export default router;
