// Endpoint that serves the category lists.

import { Router } from "express";
import * as categoryController from "../controllers/categoryController.js";
import { authenticate } from "../middlewares/auth.js";

const router = Router();

router.get("/", authenticate, categoryController.listCategories);

export default router;
