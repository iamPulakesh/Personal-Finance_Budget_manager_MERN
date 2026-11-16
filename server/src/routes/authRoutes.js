// Auth endpoints: register and login (both rate limited) and the current user's profile.

import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middlewares/auth.js";
import { authRateLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema, registerSchema } from "../validators/authValidator.js";

const router = Router();

router.post("/register", authRateLimiter, validate(registerSchema), authController.register);
router.post("/login", authRateLimiter, validate(loginSchema), authController.login);
router.get("/me", authenticate, authController.getProfile);

export default router;
